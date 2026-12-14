export interface WilayaLocation {
  code: string;
  nameFr: string;
  nameAr: string;
  lat: number;
  lng: number;
  communes: string[];
}

export const ALGERIA_WILAYAS: WilayaLocation[] = [
  { code: "01", nameFr: "Adrar", nameAr: "أدرار", lat: 27.8742, lng: -0.2939, communes: ["Adrar", "Reggane", "Timimoun"] },
  { code: "02", nameFr: "Chlef", nameAr: "الشلف", lat: 36.1653, lng: 1.3345, communes: ["Chlef", "Ténès", "Oued Fodda"] },
  { code: "03", nameFr: "Laghouat", nameAr: "الأغواط", lat: 33.8, lng: 2.8651, communes: ["Laghouat", "Aflou"] },
  { code: "04", nameFr: "Oum El Bouaghi", nameAr: "أم البواقي", lat: 35.8754, lng: 7.1135, communes: ["Oum El Bouaghi", "Aïn Beïda", "Aïn M'lila"] },
  { code: "05", nameFr: "Batna", nameAr: "باتنة", lat: 35.5559, lng: 6.1741, communes: ["Batna", "Barika", "Merouana"] },
  { code: "06", nameFr: "Béjaïa", nameAr: "بجاية", lat: 36.7515, lng: 5.0557, communes: ["Béjaïa", "Akbou", "El Kseur", "Tichy"] },
  { code: "07", nameFr: "Biskra", nameAr: "بسكرة", lat: 34.8504, lng: 5.728, communes: ["Biskra", "Tolga", "Sidi Okba"] },
  { code: "08", nameFr: "Béchar", nameAr: "بشار", lat: 31.6167, lng: -2.2167, communes: ["Béchar", "Kenadsa"] },
  { code: "09", nameFr: "Blida", nameAr: "البليدة", lat: 36.47, lng: 2.8277, communes: ["Blida", "Boufarik", "Ouled Yaïch", "El Affroun"] },
  { code: "10", nameFr: "Bouira", nameAr: "البويرة", lat: 36.3749, lng: 3.902, communes: ["Bouira", "Lakhdaria", "Sour El Ghozlane"] },
  { code: "11", nameFr: "Tamanrasset", nameAr: "تمنراست", lat: 22.785, lng: 5.5228, communes: ["Tamanrasset", "In Salah"] },
  { code: "12", nameFr: "Tébessa", nameAr: "تبسة", lat: 35.4042, lng: 8.1242, communes: ["Tébessa", "Bir El Ater", "Chéria"] },
  { code: "13", nameFr: "Tlemcen", nameAr: "تلمسان", lat: 34.8783, lng: -1.315, communes: ["Tlemcen", "Mansourah", "Maghnia", "Remchi"] },
  { code: "14", nameFr: "Tiaret", nameAr: "تيارت", lat: 35.371, lng: 1.317, communes: ["Tiaret", "Frenda", "Sougueur"] },
  { code: "15", nameFr: "Tizi Ouzou", nameAr: "تيزي وزو", lat: 36.7118, lng: 4.0459, communes: ["Tizi Ouzou", "Azazga", "Draâ Ben Khedda", "Larbaâ Nath Irathen"] },
  { code: "16", nameFr: "Alger", nameAr: "الجزائر", lat: 36.7538, lng: 3.0588, communes: ["Alger Centre", "Hydra", "Bab Ezzouar", "Kouba", "Cheraga", "Draria", "Bir Mourad Raïs", "El Biar"] },
  { code: "17", nameFr: "Djelfa", nameAr: "الجلفة", lat: 34.6728, lng: 3.263, communes: ["Djelfa", "Messaad", "Aïn Oussera"] },
  { code: "18", nameFr: "Jijel", nameAr: "جيجل", lat: 36.8206, lng: 5.7667, communes: ["Jijel", "Taher", "El Milia"] },
  { code: "19", nameFr: "Sétif", nameAr: "سطيف", lat: 36.1911, lng: 5.4137, communes: ["Sétif", "El Eulma", "Aïn Oulmene"] },
  { code: "20", nameFr: "Saïda", nameAr: "سعيدة", lat: 34.8303, lng: 0.1517, communes: ["Saïda", "Aïn El Hadjar"] },
  { code: "21", nameFr: "Skikda", nameAr: "سكيكدة", lat: 36.8762, lng: 6.9092, communes: ["Skikda", "Azzaba", "Collo"] },
  { code: "22", nameFr: "Sidi Bel Abbès", nameAr: "سيدي بلعباس", lat: 35.1899, lng: -0.6308, communes: ["Sidi Bel Abbès", "Télagh"] },
  { code: "23", nameFr: "Annaba", nameAr: "عنابة", lat: 36.9, lng: 7.7667, communes: ["Annaba", "El Bouni", "Seraïdi"] },
  { code: "24", nameFr: "Guelma", nameAr: "قالمة", lat: 36.4621, lng: 7.4261, communes: ["Guelma", "Oued Zenati"] },
  { code: "25", nameFr: "Constantine", nameAr: "قسنطينة", lat: 36.365, lng: 6.6147, communes: ["Constantine", "El Khroub", "Ali Mendjeli", "Hamma Bouziane"] },
  { code: "26", nameFr: "Médéa", nameAr: "المدية", lat: 36.2642, lng: 2.7539, communes: ["Médéa", "Berrouaghia", "Ksar El Boukhari"] },
  { code: "27", nameFr: "Mostaganem", nameAr: "مستغانم", lat: 35.9311, lng: 0.0892, communes: ["Mostaganem", "Sidi Ali"] },
  { code: "28", nameFr: "M'Sila", nameAr: "المسيلة", lat: 35.7058, lng: 4.5419, communes: ["M'Sila", "Bou Saâda", "Sidi Aïssa"] },
  { code: "29", nameFr: "Mascara", nameAr: "معسكر", lat: 35.3966, lng: 0.1403, communes: ["Mascara", "Sig", "Tighennif"] },
  { code: "30", nameFr: "Ouargla", nameAr: "ورقلة", lat: 31.9493, lng: 5.325, communes: ["Ouargla", "Hassi Messaoud", "Touggourt"] },
  { code: "31", nameFr: "Oran", nameAr: "وهران", lat: 35.6971, lng: -0.6308, communes: ["Oran", "Bir El Djir", "Es Sénia", "Aïn El Turk"] },
  { code: "32", nameFr: "El Bayadh", nameAr: "البيض", lat: 33.6832, lng: 1.0193, communes: ["El Bayadh"] },
  { code: "33", nameFr: "Illizi", nameAr: "إليزي", lat: 26.4833, lng: 8.4667, communes: ["Illizi", "Djanet"] },
  { code: "34", nameFr: "Bordj Bou Arréridj", nameAr: "برج بوعريريج", lat: 36.0732, lng: 4.7611, communes: ["Bordj Bou Arréridj", "Ras El Oued"] },
  { code: "35", nameFr: "Boumerdès", nameAr: "بومرداس", lat: 36.7664, lng: 3.4772, communes: ["Boumerdès", "Boudouaou", "Dellys", "Thénia"] },
  { code: "36", nameFr: "El Tarf", nameAr: "الطارف", lat: 36.7672, lng: 8.3138, communes: ["El Tarf", "El Kala"] },
  { code: "37", nameFr: "Tindouf", nameAr: "تندوف", lat: 27.6711, lng: -8.1474, communes: ["Tindouf"] },
  { code: "38", nameFr: "Tissemsilt", nameAr: "تيسمسيلت", lat: 35.6072, lng: 1.8108, communes: ["Tissemsilt"] },
  { code: "39", nameFr: "El Oued", nameAr: "الوادي", lat: 33.3683, lng: 6.8674, communes: ["El Oued", "Guemar"] },
  { code: "40", nameFr: "Khenchela", nameAr: "خنشلة", lat: 35.4358, lng: 7.1433, communes: ["Khenchela"] },
  { code: "41", nameFr: "Souk Ahras", nameAr: "سوق أهراس", lat: 36.2864, lng: 7.9511, communes: ["Souk Ahras"] },
  { code: "42", nameFr: "Tipaza", nameAr: "تيبازة", lat: 36.5897, lng: 2.4475, communes: ["Tipaza", "Koléa", "Cherchell", "Bou Ismaïl"] },
  { code: "43", nameFr: "Mila", nameAr: "ميلة", lat: 36.4503, lng: 6.2644, communes: ["Mila", "Chelghoum Laïd"] },
  { code: "44", nameFr: "Aïn Defla", nameAr: "عين الدفلى", lat: 36.264, lng: 1.9679, communes: ["Aïn Defla", "Khemis Miliana"] },
  { code: "45", nameFr: "Naâma", nameAr: "النعامة", lat: 33.2667, lng: -0.3167, communes: ["Naâma", "Mécheria"] },
  { code: "46", nameFr: "Aïn Témouchent", nameAr: "عين تموشنت", lat: 35.2975, lng: -1.1404, communes: ["Aïn Témouchent", "Beni Saf"] },
  { code: "47", nameFr: "Ghardaïa", nameAr: "غرداية", lat: 32.4909, lng: 3.6735, communes: ["Ghardaïa", "Metlili"] },
  { code: "48", nameFr: "Relizane", nameAr: "غليزان", lat: 35.7373, lng: 0.5559, communes: ["Relizane", "Oued Rhiou"] },
];
