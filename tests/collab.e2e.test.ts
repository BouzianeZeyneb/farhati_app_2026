import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import express from "express";
import { createCollabRouter } from "../server/collabRoutes.ts";

let server: http.Server;
let baseUrl = "";
let tempDir = "";
let dbFilePath = "";

interface ApiResponse<T = any> {
  status: number;
  data: T;
}

async function api<T = any>(
  routePath: string,
  options: {
    method?: string;
    token?: string;
    body?: unknown;
  } = {}
): Promise<ApiResponse<T>> {
  const headers: Record<string, string> = {};
  if (options.token) {
    headers["Authorization"] = `Bearer ${options.token}`;
  }
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${baseUrl}${routePath}`, {
    method: options.method || "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const text = await res.text();
  let data: any = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { raw: text };
  }
  return { status: res.status, data };
}

async function registerAndVerify(input: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  profileType: "MARIÉE" | "MEMBRE";
}) {
  const reg = await api("/api/collab/auth/register", {
    method: "POST",
    body: {
      firstName: input.firstName,
      lastName: input.lastName,
      name: `${input.firstName} ${input.lastName}`,
      email: input.email,
      password: input.password,
      profileType: input.profileType,
      weddingDate: "2026-08-22",
    },
  });
  assert.equal(reg.status, 201, `Register failed: ${JSON.stringify(reg.data)}`);
  assert.ok(reg.data.token);
  assert.ok(reg.data.verification?.previewCode);

  const ver = await api("/api/collab/auth/verify-code", {
    method: "POST",
    token: reg.data.token,
    body: {
      channel: "email",
      code: reg.data.verification.previewCode,
      prepareSms: false,
    },
  });
  assert.equal(ver.status, 200);
  assert.equal(ver.data.user.accountStatus, "active");

  return {
    token: reg.data.token as string,
    user: ver.data.user,
    spaces: ver.data.spaces as any[],
  };
}

before(async () => {
  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "farhati-collab-test-"));
  dbFilePath = path.join(tempDir, "collab-test-db.json");

  const app = express();
  app.use(express.json({ limit: "8mb" }));
  app.use(
    "/api/collab",
    createCollabRouter({
      dbFilePath,
      allowShortInviteTtlForTest: true,
    })
  );

  server = app.listen(0, "127.0.0.1");
  await new Promise<void>((resolve) => {
    server.once("listening", () => resolve());
  });
  const addr = server.address();
  if (!addr || typeof addr === "string") {
    throw new Error("Failed to bind ephemeral port");
  }
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

after(async () => {
  if (server) {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  }
  await new Promise<void>((resolve) => setTimeout(resolve, 120));
  if (tempDir && fs.existsSync(tempDir)) {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});

test("Tests A-J: Full-stack Collaboration roles, 23 permissions, selective sharing, missions, comments, polls, notifications, and 2-account SSE sync", async () => {
  // -------------------------------------------------------------------------
  // TEST A: Authentication, Roles & Strict Separation (Mariée vs Membre)
  // -------------------------------------------------------------------------
  const bride = await registerAndVerify({
    firstName: "Sarah",
    lastName: "Benali",
    email: "sarah.mariee@farhati.test",
    password: "Password1",
    profileType: "MARIÉE",
  });
  assert.equal(bride.user.profileType, "MARIÉE");
  assert.equal(bride.spaces.length, 1);
  assert.equal(bride.spaces[0].isOwner, true);
  const spaceId = bride.spaces[0].id as string;

  const member1 = await registerAndVerify({
    firstName: "Amina",
    lastName: "Benali",
    email: "amina.membre@farhati.test",
    password: "Password1",
    profileType: "MEMBRE",
  });
  assert.equal(member1.user.profileType, "MEMBRE");
  assert.equal(member1.spaces.length, 0);

  const member2 = await registerAndVerify({
    firstName: "Lina",
    lastName: "Kaddour",
    email: "lina.membre@farhati.test",
    password: "Password1",
    profileType: "MEMBRE",
  });
  assert.equal(member2.user.profileType, "MEMBRE");

  // Wrong password rejected (401); valid login succeeds (200)
  const badLogin = await api("/api/collab/auth/login", {
    method: "POST",
    body: { identifier: "sarah.mariee@farhati.test", password: "WrongPassword1" },
  });
  assert.equal(badLogin.status, 401);

  const goodLogin = await api("/api/collab/auth/login", {
    method: "POST",
    body: { identifier: "amina.membre@farhati.test", password: "Password1" },
  });
  assert.equal(goodLogin.status, 200);
  assert.equal(goodLogin.data.user.id, member1.user.id);

  // Outsider cannot read Bride's space
  const outsiderFetch = await api(`/api/collab/spaces/${spaceId}`, {
    token: member1.token,
  });
  assert.equal(outsiderFetch.status, 403);

  // -------------------------------------------------------------------------
  // TEST B: Invitations Lifecycle (Create, Preview, Accept, Duplicate 409, Expired 410, Revoked 410)
  // -------------------------------------------------------------------------
  // Member cannot create invitations (403)
  const memberInviteAttempt = await api(`/api/collab/spaces/${spaceId}/invitations`, {
    method: "POST",
    token: member1.token,
    body: { inviteeLabel: "Unauthorized", relation: "Amie", presetRole: "member" },
  });
  assert.equal(memberInviteAttempt.status, 403);

  // Bride creates a viewer invite with restricted permissions for Member 1
  const inv1Res = await api(`/api/collab/spaces/${spaceId}/invitations`, {
    method: "POST",
    token: bride.token,
    body: {
      inviteeLabel: "Sœur Amina",
      relation: "Sœur",
      channel: "link",
      presetRole: "viewer",
      permissions: {
        viewTrousseau: true,
        addTrousseau: false,
        editTrousseau: false,
        deleteTrousseau: false,
        commentTrousseau: false,
        suggestTrousseau: false,
        viewPlanning: true,
        editPlanning: false,
        commentPlanning: false,
        suggestPlanning: false,
        viewTasks: false,
        viewAssignedTasks: true,
        addTasks: false,
        editTasks: false,
        updateAssignedTasks: true,
        deleteTasks: false,
        commentTasks: false,
        viewSharedIdeas: true,
        addSharedIdeas: false,
        commentIdeas: false,
        votePolls: false,
        viewTeamMembers: false,
        participateDiscussions: false,
      },
    },
  });
  assert.equal(inv1Res.status, 201);
  const inv1Token = inv1Res.data.invitation.token as string;
  const inv1Code = inv1Res.data.invitation.code as string;

  // Preview invitation
  const preview = await api(`/api/collab/invitations/preview/${inv1Code}`);
  assert.equal(preview.status, 200);
  assert.equal(preview.data.spaceId, spaceId);

  // Member 1 accepts invitation
  const accept1 = await api("/api/collab/invitations/accept", {
    method: "POST",
    token: member1.token,
    body: { token: inv1Token },
  });
  assert.equal(accept1.status, 200);
  assert.equal(accept1.data.snapshot.space.isOwner, false);

  // Duplicate reuse of accepted single-use invitation by Member 2 -> 409
  const duplicateAccept = await api("/api/collab/invitations/accept", {
    method: "POST",
    token: member2.token,
    body: { token: inv1Token },
  });
  assert.equal(duplicateAccept.status, 409);

  // Short-TTL expired invitation -> 410
  const expiredInv = await api(`/api/collab/spaces/${spaceId}/invitations`, {
    method: "POST",
    token: bride.token,
    body: {
      inviteeLabel: "Invitée expirée",
      relation: "Amie",
      presetRole: "member",
      expiresInMs: -50,
    },
  });
  assert.equal(expiredInv.status, 201);
  const acceptExpired = await api("/api/collab/invitations/accept", {
    method: "POST",
    token: member2.token,
    body: { token: expiredInv.data.invitation.token },
  });
  assert.equal(acceptExpired.status, 410);

  // Revoked invitation -> 410
  const revocableInv = await api(`/api/collab/spaces/${spaceId}/invitations`, {
    method: "POST",
    token: bride.token,
    body: { inviteeLabel: "À révoquer", relation: "Amie", presetRole: "member" },
  });
  assert.equal(revocableInv.status, 201);
  const revokeRes = await api(
    `/api/collab/spaces/${spaceId}/invitations/${revocableInv.data.invitation.id}/revoke`,
    { method: "POST", token: bride.token }
  );
  assert.equal(revokeRes.status, 200);
  const acceptRevoked = await api("/api/collab/invitations/accept", {
    method: "POST",
    token: member2.token,
    body: { token: revocableInv.data.invitation.token },
  });
  assert.equal(acceptRevoked.status, 410);

  // Invite Member 2 cleanly as standard member
  const inv2Res = await api(`/api/collab/spaces/${spaceId}/invitations`, {
    method: "POST",
    token: bride.token,
    body: { inviteeLabel: "Amie Lina", relation: "Amie", presetRole: "member" },
  });
  assert.equal(inv2Res.status, 201);
  const accept2 = await api("/api/collab/invitations/accept", {
    method: "POST",
    token: member2.token,
    body: { code: inv2Res.data.invitation.code },
  });
  assert.equal(accept2.status, 200);

  // Member 1 has viewTeamMembers = false -> only sees Owner + self in members!
  const snapM1Init = await api(`/api/collab/spaces/${spaceId}`, {
    token: member1.token,
  });
  assert.equal(snapM1Init.status, 200);
  assert.equal(snapM1Init.data.members.length, 2);
  assert.equal(
    snapM1Init.data.members.some((m: any) => m.userId === member2.user.id),
    false
  );

  // Find Member 1's CollabMember record from Bride snapshot
  const brideSnap1 = await api(`/api/collab/spaces/${spaceId}`, {
    token: bride.token,
  });
  const member1Record = brideSnap1.data.members.find(
    (m: any) => m.userId === member1.user.id
  );
  assert.ok(member1Record);

  // -------------------------------------------------------------------------
  // TEST C: All 23 Granular Permissions & Owner-Only 403 Enforcement
  // -------------------------------------------------------------------------
  // Bride seeds one Trousseau item, one Planning event, one Idea, one Poll
  const seedItemRes = await api(`/api/collab/spaces/${spaceId}/trousseau`, {
    method: "POST",
    token: bride.token,
    body: {
      name: "Robe Blanche Principale",
      categoryLabel: "Tenues",
      quantity: 1,
      priceDA: 95000,
      visibleToMembers: true,
      allowComments: true,
      allowSuggestions: true,
      allowEditing: false,
    },
  });
  assert.equal(seedItemRes.status, 201);
  const publicItemId = seedItemRes.data.snapshot.trousseau[0].id as string;

  const seedEventRes = await api(`/api/collab/spaces/${spaceId}/planning`, {
    method: "POST",
    token: bride.token,
    body: {
      title: "Essayage Robe",
      date: "2026-06-20",
      time: "14:00",
      location: "Atelier Alger",
      visibleToMembers: true,
    },
  });
  assert.equal(seedEventRes.status, 201);
  const eventId = seedEventRes.data.snapshot.planning[0].id as string;

  const seedIdeaRes = await api(`/api/collab/spaces/${spaceId}/ideas`, {
    method: "POST",
    token: bride.token,
    body: {
      title: "Bouquet pivoines",
      category: "Décoration",
      description: "Tons pastel rose et ivoire",
    },
  });
  assert.equal(seedIdeaRes.status, 201);
  const ideaId = seedIdeaRes.data.snapshot.ideas[0].id as string;

  // Member 1 tries restricted actions -> MUST return 403
  assert.equal(
    (
      await api(`/api/collab/spaces/${spaceId}/trousseau`, {
        method: "POST",
        token: member1.token,
        body: { name: "Test", categoryLabel: "Tenues", quantity: 1, priceDA: 1000 },
      })
    ).status,
    403
  );
  assert.equal(
    (
      await api(`/api/collab/spaces/${spaceId}/trousseau/${publicItemId}`, {
        method: "PATCH",
        token: member1.token,
        body: { name: "Hacked" },
      })
    ).status,
    403
  );
  assert.equal(
    (
      await api(`/api/collab/spaces/${spaceId}/trousseau/${publicItemId}`, {
        method: "DELETE",
        token: member1.token,
      })
    ).status,
    403
  );
  assert.equal(
    (
      await api(`/api/collab/spaces/${spaceId}/trousseau/${publicItemId}/reviews`, {
        method: "POST",
        token: member1.token,
        body: { reaction: "adore", comment: "Blocked" },
      })
    ).status,
    403
  );
  assert.equal(
    (
      await api(`/api/collab/spaces/${spaceId}/suggestions`, {
        method: "POST",
        token: member1.token,
        body: { name: "Escarpins", categoryLabel: "Chaussures", description: "Test" },
      })
    ).status,
    403
  );
  assert.equal(
    (
      await api(`/api/collab/spaces/${spaceId}/planning`, {
        method: "POST",
        token: member1.token,
        body: { title: "X", date: "2026-07-01", time: "10:00", location: "Y" },
      })
    ).status,
    403
  );
  assert.equal(
    (
      await api(`/api/collab/spaces/${spaceId}/events/${eventId}/suggestions`, {
        method: "POST",
        token: member1.token,
        body: { reason: "Décaler à 16h" },
      })
    ).status,
    403
  );
  assert.equal(
    (
      await api(`/api/collab/spaces/${spaceId}/tasks`, {
        method: "POST",
        token: member1.token,
        body: { title: "Forbidden task", dueDate: "2026-06-10", category: "Autre" },
      })
    ).status,
    403
  );
  assert.equal(
    (
      await api(`/api/collab/spaces/${spaceId}/ideas`, {
        method: "POST",
        token: member1.token,
        body: { title: "No perm", category: "Tenues", description: "Blocked" },
      })
    ).status,
    403
  );
  assert.equal(
    (
      await api(`/api/collab/spaces/${spaceId}/comments`, {
        method: "POST",
        token: member1.token,
        body: { targetType: "general", targetId: "general", text: "Blocked chat" },
      })
    ).status,
    403
  );
  assert.equal(
    (
      await api(`/api/collab/spaces/${spaceId}/comments`, {
        method: "POST",
        token: member1.token,
        body: { targetType: "idea", targetId: ideaId, text: "Blocked idea comment" },
      })
    ).status,
    403
  );
  assert.equal(
    (
      await api(`/api/collab/spaces/${spaceId}/comments`, {
        method: "POST",
        token: member1.token,
        body: { targetType: "event", targetId: eventId, text: "Blocked event comment" },
      })
    ).status,
    403
  );

  // Owner-only endpoints strictly return 403 for Member 2 (even with full member role)
  assert.equal(
    (await api(`/api/collab/spaces/${spaceId}/history`, { token: member2.token }))
      .status,
    403
  );
  assert.equal(
    (
      await api(`/api/collab/spaces/${spaceId}/settings`, {
        method: "PUT",
        token: member2.token,
        body: { defaultInviteRole: "admin" },
      })
    ).status,
    403
  );
  assert.equal(
    (
      await api(`/api/collab/spaces/${spaceId}/trousseau-categories`, {
        method: "PUT",
        token: member2.token,
        body: { hiddenCategories: ["Tenues"] },
      })
    ).status,
    403
  );
  assert.equal(
    (
      await api(`/api/collab/spaces/${spaceId}/polls`, {
        method: "POST",
        token: member2.token,
        body: { question: "Q?", options: ["A", "B"] },
      })
    ).status,
    403
  );
  assert.equal(
    (
      await api(
        `/api/collab/spaces/${spaceId}/members/${member1Record.id}/permissions`,
        {
          method: "PUT",
          token: member2.token,
          body: { presetRole: "admin", permissions: member1Record.permissions },
        }
      )
    ).status,
    403
  );

  // -------------------------------------------------------------------------
  // TEST D: Selective Trousseau Sharing, Hidden Categories & Per-Item Locks
  // -------------------------------------------------------------------------
  // Create a "Beauté" item and a private item scoped ONLY to Member 2
  const beautyRes = await api(`/api/collab/spaces/${spaceId}/trousseau`, {
    method: "POST",
    token: bride.token,
    body: {
      name: "Coffret Parfum Privé",
      categoryLabel: "Beauté",
      quantity: 1,
      priceDA: 25000,
      visibleToMembers: true,
    },
  });
  assert.equal(beautyRes.status, 201);

  const scopedM2Res = await api(`/api/collab/spaces/${spaceId}/trousseau`, {
    method: "POST",
    token: bride.token,
    body: {
      name: "Parure Or Spéciale Lina",
      categoryLabel: "Bijoux",
      quantity: 1,
      priceDA: 180000,
      visibleToMembers: true,
      visibleMemberIds: [member2.user.id],
      allowComments: false,
      allowSuggestions: false,
      allowEditing: false,
    },
  });
  assert.equal(scopedM2Res.status, 201);
  const scopedItemId = scopedM2Res.data.snapshot.trousseau.find(
    (i: any) => i.name === "Parure Or Spéciale Lina"
  ).id as string;

  // Bride hides category "Beauté" from members
  const hideCatRes = await api(
    `/api/collab/spaces/${spaceId}/trousseau-categories`,
    {
      method: "PUT",
      token: bride.token,
      body: { hiddenCategories: ["Beauté"] },
    }
  );
  assert.equal(hideCatRes.status, 200);

  // Member 1 sees ONLY Robe Blanche (not Beauté, not Lina's scoped item, not hiddenTrousseauCategories)
  const snapM1Selective = await api(`/api/collab/spaces/${spaceId}`, {
    token: member1.token,
  });
  assert.equal(snapM1Selective.status, 200);
  assert.deepEqual(
    snapM1Selective.data.trousseau.map((i: any) => i.name),
    ["Robe Blanche Principale"]
  );
  assert.deepEqual(snapM1Selective.data.settings.hiddenTrousseauCategories, []);

  // Member 2 sees Robe Blanche AND Parure Or Spéciale Lina (not Beauté)
  const snapM2Selective = await api(`/api/collab/spaces/${spaceId}`, {
    token: member2.token,
  });
  assert.equal(snapM2Selective.status, 200);
  assert.equal(
    snapM2Selective.data.trousseau.some((i: any) => i.id === scopedItemId),
    true
  );
  assert.equal(
    snapM2Selective.data.trousseau.some((i: any) => i.categoryLabel === "Beauté"),
    false
  );

  // Member 2 has commentTrousseau & suggestTrousseau in general,
  // BUT scopedItemId has allowComments=false and allowSuggestions=false -> MUST return 403!
  const blockedItemComment = await api(`/api/collab/spaces/${spaceId}/comments`, {
    method: "POST",
    token: member2.token,
    body: { targetType: "trousseau", targetId: scopedItemId, text: "Nice!" },
  });
  assert.equal(blockedItemComment.status, 403);

  const blockedItemReview = await api(
    `/api/collab/spaces/${spaceId}/trousseau/${scopedItemId}/reviews`,
    {
      method: "POST",
      token: member2.token,
      body: { reaction: "adore", comment: "Locked review" },
    }
  );
  assert.equal(blockedItemReview.status, 403);

  const blockedItemSug = await api(`/api/collab/spaces/${spaceId}/suggestions`, {
    method: "POST",
    token: member2.token,
    body: {
      targetItemId: scopedItemId,
      name: "Parure modifiée",
      categoryLabel: "Bijoux",
      description: "Locked suggestion",
    },
  });
  assert.equal(blockedItemSug.status, 403);

  // Member 2 submits modification suggestion on publicItemId (allowSuggestions=true), Bride approves -> updates original item!
  const modSugRes = await api(`/api/collab/spaces/${spaceId}/suggestions`, {
    method: "POST",
    token: member2.token,
    body: {
      targetItemId: publicItemId,
      name: "Robe Blanche Ivoire Dentelle",
      categoryLabel: "Tenues",
      description: "Avec traîne en dentelle de Calais",
      messageToBride: "Modèle encore plus fluide ♡",
    },
  });
  assert.equal(modSugRes.status, 201);
  const modSugId = modSugRes.data.snapshot.suggestions[0].id as string;

  const approveModSug = await api(
    `/api/collab/spaces/${spaceId}/suggestions/${modSugId}/respond`,
    {
      method: "POST",
      token: bride.token,
      body: { decision: "accepted", reply: "Excellente idée !" },
    }
  );
  assert.equal(approveModSug.status, 200);
  const updatedPublicItem = approveModSug.data.snapshot.trousseau.find(
    (i: any) => i.id === publicItemId
  );
  assert.equal(updatedPublicItem.name, "Robe Blanche Ivoire Dentelle");

  // -------------------------------------------------------------------------
  // TEST E: Tasks & Missions (viewAssignedTasks & updateAssignedTasks 403 structural guard)
  // -------------------------------------------------------------------------
  const assignedTaskRes = await api(`/api/collab/spaces/${spaceId}/tasks`, {
    method: "POST",
    token: bride.token,
    body: {
      title: "Confirmer fleuriste",
      description: "Appeler pour devis centres de table",
      dueDate: "2026-06-15",
      category: "Décoration",
      priority: "high",
      assigneeUserId: member1.user.id,
      subtasks: [
        { title: "Envoyer photos", done: false },
        { title: "Valider tarif", done: false },
      ],
    },
  });
  assert.equal(assignedTaskRes.status, 201);
  const assignedTask = assignedTaskRes.data.snapshot.tasks[0];
  const assignedTaskId = assignedTask.id as string;

  const unassignedTaskRes = await api(`/api/collab/spaces/${spaceId}/tasks`, {
    method: "POST",
    token: bride.token,
    body: {
      title: "Tâche autre membre",
      dueDate: "2026-06-18",
      category: "Autre",
      assigneeUserId: member2.user.id,
    },
  });
  assert.equal(unassignedTaskRes.status, 201);

  // Member 1 has viewTasks=false & viewAssignedTasks=true -> sees ONLY assigned task!
  const snapM1Tasks = await api(`/api/collab/spaces/${spaceId}`, {
    token: member1.token,
  });
  assert.deepEqual(
    snapM1Tasks.data.tasks.map((t: any) => t.id),
    [assignedTaskId]
  );

  // Member 1 has editTasks=false & updateAssignedTasks=true:
  // Cannot rename task / change assignee (403)
  const illegalTaskTitleChange = await api(
    `/api/collab/spaces/${spaceId}/tasks/${assignedTaskId}`,
    {
      method: "PATCH",
      token: member1.token,
      body: { title: "Titre modifié illégalement" },
    }
  );
  assert.equal(illegalTaskTitleChange.status, 403);

  // CAN accept mission & complete subtask 1 -> progress becomes 50%
  const updatedSubtasks = assignedTask.subtasks.map((s: any, idx: number) =>
    idx === 0 ? { ...s, done: true } : s
  );
  const validMissionProgress = await api(
    `/api/collab/spaces/${spaceId}/tasks/${assignedTaskId}`,
    {
      method: "PATCH",
      token: member1.token,
      body: {
        assignmentAccepted: true,
        status: "in_progress",
        subtasks: updatedSubtasks,
      },
    }
  );
  assert.equal(validMissionProgress.status, 200);
  assert.equal(validMissionProgress.data.snapshot.tasks[0].assignmentAccepted, true);
  assert.equal(validMissionProgress.data.snapshot.tasks[0].progress, 50);

  // -------------------------------------------------------------------------
  // TEST F: Threaded Comments, Edit/Delete Authorization & Leak Prevention
  // -------------------------------------------------------------------------
  // Bride unlocks comment/discussion/planning/poll permissions for Member 1
  const unlockM1 = await api(
    `/api/collab/spaces/${spaceId}/members/${member1Record.id}/permissions`,
    {
      method: "PUT",
      token: bride.token,
      body: {
        presetRole: "member",
        permissions: {
          ...member1Record.permissions,
          commentTrousseau: true,
          commentPlanning: true,
          suggestPlanning: true,
          commentTasks: true,
          commentIdeas: true,
          votePolls: true,
          viewTeamMembers: true,
          participateDiscussions: true,
        },
      },
    }
  );
  assert.equal(unlockM1.status, 200);

  // Bride comments on assigned task -> Member 1 replies -> edits own -> Member 2 cannot edit/delete -> Bride deletes
  const ownerTaskComment = await api(`/api/collab/spaces/${spaceId}/comments`, {
    method: "POST",
    token: bride.token,
    body: {
      targetType: "task",
      targetId: assignedTaskId,
      text: "Merci de vérifier la disponibilité de juin ♡",
    },
  });
  assert.equal(ownerTaskComment.status, 201);
  const parentCommentId = ownerTaskComment.data.comment.id as string;

  const member1Reply = await api(`/api/collab/spaces/${spaceId}/comments`, {
    method: "POST",
    token: member1.token,
    body: {
      targetType: "task",
      targetId: assignedTaskId,
      parentId: parentCommentId,
      text: "Je les appelle ce matin !",
    },
  });
  assert.equal(member1Reply.status, 201);
  const replyId = member1Reply.data.comment.id as string;

  const editOwnComment = await api(
    `/api/collab/spaces/${spaceId}/comments/${replyId}`,
    {
      method: "PATCH",
      token: member1.token,
      body: { text: "Je les appelle à 10h précises !" },
    }
  );
  assert.equal(editOwnComment.status, 200);

  const otherEditAttempt = await api(
    `/api/collab/spaces/${spaceId}/comments/${replyId}`,
    {
      method: "PATCH",
      token: member2.token,
      body: { text: "Hacked comment" },
    }
  );
  assert.equal(otherEditAttempt.status, 403);

  const otherDeleteAttempt = await api(
    `/api/collab/spaces/${spaceId}/comments/${replyId}`,
    {
      method: "DELETE",
      token: member2.token,
    }
  );
  assert.equal(otherDeleteAttempt.status, 403);

  // Bride posts a comment on scopedItemId (visible only to Member 2) -> Member 1 must NOT see it!
  const privateItemComment = await api(`/api/collab/spaces/${spaceId}/comments`, {
    method: "POST",
    token: bride.token,
    body: {
      targetType: "trousseau",
      targetId: scopedItemId,
      text: "Note secrète pour Lina uniquement",
    },
  });
  assert.equal(privateItemComment.status, 201);

  const m1CommentLeakCheck = await api(`/api/collab/spaces/${spaceId}`, {
    token: member1.token,
  });
  assert.equal(
    m1CommentLeakCheck.data.comments.some((c: any) => c.targetId === scopedItemId),
    false
  );

  // Owner deletes Member 1's reply cleanly
  const ownerDeleteReply = await api(
    `/api/collab/spaces/${spaceId}/comments/${replyId}`,
    { method: "DELETE", token: bride.token }
  );
  assert.equal(ownerDeleteReply.status, 200);

  // -------------------------------------------------------------------------
  // TEST G: Planning Event Adjustment Suggestions & Shared Ideas
  // -------------------------------------------------------------------------
  const evSugRes = await api(
    `/api/collab/spaces/${spaceId}/events/${eventId}/suggestions`,
    {
      method: "POST",
      token: member1.token,
      body: {
        proposedTime: "16:30",
        reason: "Maman arrive à 15h45",
      },
    }
  );
  assert.equal(evSugRes.status, 201);
  const evSugId = evSugRes.data.snapshot.eventSuggestions[0].id as string;

  const evSugApprove = await api(
    `/api/collab/spaces/${spaceId}/events/suggestions/${evSugId}/respond`,
    {
      method: "POST",
      token: bride.token,
      body: { decision: "accepted", reply: "Parfait, on décale !" },
    }
  );
  assert.equal(evSugApprove.status, 200);
  assert.equal(evSugApprove.data.snapshot.planning[0].time, "16:30");

  // -------------------------------------------------------------------------
  // TEST H: Polls & Votes (Scoped, Single/Multi, Duplicate 409, Closed 409)
  // -------------------------------------------------------------------------
  const scopedPollRes = await api(`/api/collab/spaces/${spaceId}/polls`, {
    method: "POST",
    token: bride.token,
    body: {
      question: "Couleur des dragées ?",
      options: ["Ivory & Or", "Rose poudré"],
      allowMultipleVotes: false,
      invitedMemberIds: [member1.user.id],
    },
  });
  assert.equal(scopedPollRes.status, 201);
  const poll1 = scopedPollRes.data.snapshot.polls[0];

  // Member 2 is not in invitedMemberIds -> hidden in snapshot + 403 on vote
  const m2PollSnap = await api(`/api/collab/spaces/${spaceId}`, {
    token: member2.token,
  });
  assert.equal(m2PollSnap.data.polls.length, 0);

  const m2UninvitedVote = await api(
    `/api/collab/spaces/${spaceId}/polls/${poll1.id}/vote`,
    {
      method: "POST",
      token: member2.token,
      body: { optionIds: [poll1.options[0].id] },
    }
  );
  assert.equal(m2UninvitedVote.status, 403);

  // Member 1 votes -> 200; duplicate vote -> 409
  const m1Vote1 = await api(
    `/api/collab/spaces/${spaceId}/polls/${poll1.id}/vote`,
    {
      method: "POST",
      token: member1.token,
      body: { optionIds: [poll1.options[0].id] },
    }
  );
  assert.equal(m1Vote1.status, 200);

  const m1DupVote = await api(
    `/api/collab/spaces/${spaceId}/polls/${poll1.id}/vote`,
    {
      method: "POST",
      token: member1.token,
      body: { optionIds: [poll1.options[1].id] },
    }
  );
  assert.equal(m1DupVote.status, 409);

  // Bride closes poll -> Bride voting after close -> 409
  const closePoll = await api(
    `/api/collab/spaces/${spaceId}/polls/${poll1.id}/close`,
    { method: "POST", token: bride.token }
  );
  assert.equal(closePoll.status, 200);
  assert.equal(closePoll.data.snapshot.polls[0].closed, true);

  const closedVote = await api(
    `/api/collab/spaces/${spaceId}/polls/${poll1.id}/vote`,
    {
      method: "POST",
      token: bride.token,
      body: { optionIds: [poll1.options[0].id] },
    }
  );
  assert.equal(closedVote.status, 409);

  // -------------------------------------------------------------------------
  // TEST I: Deep-Linked Notifications & Owner-Only Full History
  // -------------------------------------------------------------------------
  const m1FinalNotifs = await api(`/api/collab/spaces/${spaceId}`, {
    token: member1.token,
  });
  const pollNotif = m1FinalNotifs.data.notifications.find(
    (n: any) => n.targetType === "poll"
  );
  assert.ok(pollNotif);
  assert.equal(pollNotif.targetId, poll1.id);

  const ownerHistory = await api(`/api/collab/spaces/${spaceId}/history`, {
    token: bride.token,
  });
  assert.equal(ownerHistory.status, 200);
  assert.ok(ownerHistory.data.history.length >= 5);

  // -------------------------------------------------------------------------
  // TEST J: 2-Account Live SSE Synchronization & Immediate Revocation
  // -------------------------------------------------------------------------
  const sseAbort = new AbortController();
  const sseRes = await fetch(`${baseUrl}/api/collab/spaces/${spaceId}/stream`, {
    headers: { Authorization: `Bearer ${member1.token}` },
    signal: sseAbort.signal,
  });
  assert.equal(sseRes.status, 200);
  const reader = sseRes.body!.getReader();
  const decoder = new TextDecoder();
  let sseBuffer = "";

  async function readSseUntil(needle: string, timeoutMs = 4000): Promise<string> {
    const deadline = Date.now() + timeoutMs;
    while (!sseBuffer.includes(needle)) {
      const remaining = deadline - Date.now();
      if (remaining <= 0) {
        throw new Error(`Timed out waiting for SSE "${needle}". Buffer: ${sseBuffer}`);
      }
      const chunkPromise = reader.read();
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error(`SSE read timeout waiting for ${needle}`)), remaining)
      );
      const { value, done } = await Promise.race([chunkPromise, timeoutPromise]);
      if (done) break;
      sseBuffer += decoder.decode(value, { stream: true });
    }
    return sseBuffer;
  }

  // Wait for initial connection frame
  await readSseUntil("event: connected");

  // Bride triggers a real change -> Member 1 receives live event: sync
  const liveTaskRes = await api(`/api/collab/spaces/${spaceId}/tasks`, {
    method: "POST",
    token: bride.token,
    body: {
      title: "Mission SSE Temps Réel",
      dueDate: "2026-06-28",
      category: "Logistique",
      assigneeUserId: member1.user.id,
    },
  });
  assert.equal(liveTaskRes.status, 201);
  await readSseUntil("event: sync");

  // Bride suspends Member 1 -> Member 1 receives event: revoked and loses API access (403)
  const suspendRes = await api(
    `/api/collab/spaces/${spaceId}/members/${member1Record.id}/status`,
    {
      method: "PATCH",
      token: bride.token,
      body: { status: "suspended" },
    }
  );
  assert.equal(suspendRes.status, 200);
  await readSseUntil("event: revoked");

  const suspendedSnap = await api(`/api/collab/spaces/${spaceId}`, {
    token: member1.token,
  });
  assert.equal(suspendedSnap.status, 403);

  sseAbort.abort();
  await reader.cancel().catch(() => undefined);
});
