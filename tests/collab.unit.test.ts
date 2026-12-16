import assert from "node:assert/strict";
import test from "node:test";
import {
  getPresetPermissions,
  OWNER_FULL_PERMISSIONS,
  type PermissionKey,
} from "../src/types/collaboration.ts";
import {
  extractTokenFromInput,
  normalizeCollabUser,
} from "../src/store/collaborationContext.tsx";

const ALL_23_PERMISSION_KEYS: PermissionKey[] = [
  "viewTrousseau",
  "addTrousseau",
  "editTrousseau",
  "deleteTrousseau",
  "commentTrousseau",
  "suggestTrousseau",
  "viewPlanning",
  "editPlanning",
  "commentPlanning",
  "suggestPlanning",
  "viewTasks",
  "viewAssignedTasks",
  "addTasks",
  "editTasks",
  "updateAssignedTasks",
  "deleteTasks",
  "commentTasks",
  "viewSharedIdeas",
  "addSharedIdeas",
  "commentIdeas",
  "votePolls",
  "viewTeamMembers",
  "participateDiscussions",
];

test("OWNER_FULL_PERMISSIONS contains all 23 flags enabled", () => {
  assert.equal(Object.keys(OWNER_FULL_PERMISSIONS).length, 23);
  for (const key of ALL_23_PERMISSION_KEYS) {
    assert.equal(OWNER_FULL_PERMISSIONS[key], true, `Expected ${key} to be true`);
  }
});

test("getPresetPermissions enforces non-owner boundaries across all 3 presets", () => {
  const admin = getPresetPermissions("admin");
  const member = getPresetPermissions("member");
  const viewer = getPresetPermissions("viewer");

  assert.equal(Object.keys(admin).length, 23);
  assert.equal(Object.keys(member).length, 23);
  assert.equal(Object.keys(viewer).length, 23);

  // Non-owners never receive destructive delete privileges by default
  assert.equal(admin.deleteTrousseau, false);
  assert.equal(admin.deleteTasks, false);
  assert.equal(member.deleteTrousseau, false);
  assert.equal(member.deleteTasks, false);
  assert.equal(viewer.deleteTrousseau, false);
  assert.equal(viewer.deleteTasks, false);

  // Viewer preset can view, comment, vote, and update assigned tasks but not create/edit
  assert.equal(viewer.viewTrousseau, true);
  assert.equal(viewer.addTrousseau, false);
  assert.equal(viewer.editTrousseau, false);
  assert.equal(viewer.editPlanning, false);
  assert.equal(viewer.addTasks, false);
  assert.equal(viewer.editTasks, false);
  assert.equal(viewer.addSharedIdeas, false);
  assert.equal(viewer.votePolls, true);
  assert.equal(viewer.participateDiscussions, true);

  // Member preset supports participation without structural edits on trousseau/planning
  assert.equal(member.viewTrousseau, true);
  assert.equal(member.editTrousseau, false);
  assert.equal(member.editPlanning, false);
  assert.equal(member.suggestPlanning, true);
  assert.equal(member.suggestTrousseau, true);
  assert.equal(member.addSharedIdeas, true);
});

test("extractTokenFromInput parses raw tokens, query params, and hash URLs", () => {
  assert.equal(extractTokenFromInput("  inv_abc123XYZ  "), "inv_abc123XYZ");
  assert.equal(
    extractTokenFromInput("https://farhati.app/?invite=inv_tok_9981"),
    "inv_tok_9981"
  );
  assert.equal(
    extractTokenFromInput("https://farhati.app/#/rejoindre-espace?invite=FARHATI-9K21&src=wa"),
    "FARHATI-9K21"
  );
  assert.equal(extractTokenFromInput(""), "");
});

test("normalizeCollabUser safely handles undefined, missing profileType, and valid users", () => {
  assert.equal(normalizeCollabUser(undefined), null);
  assert.equal(normalizeCollabUser(null), null);
  assert.equal(normalizeCollabUser({}), null);

  const legacyUser = normalizeCollabUser({
    id: "usr-123",
    name: "Amina",
    email: "amina@example.com",
  });
  assert.ok(legacyUser);
  assert.equal(legacyUser.profileType, "MARIÉE");
  assert.equal(legacyUser.emailOrPhone, "amina@example.com");

  const memberUser = normalizeCollabUser({
    id: "usr-456",
    name: "Sara",
    phone: "0550123456",
    profileType: "MEMBRE",
  });
  assert.ok(memberUser);
  assert.equal(memberUser.profileType, "MEMBRE");
  assert.equal(memberUser.emailOrPhone, "0550123456");
});
