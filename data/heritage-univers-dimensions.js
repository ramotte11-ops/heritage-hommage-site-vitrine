// Hauteurs des aperçus [ordinateur (1800 px de large), mobile (780 px de large)].
// Elles réservent la place exacte de chaque image avant son chargement.
export const DIMENSIONS = {
  "africain-epure": {
    fr: { hero: [1009, 1380], recit: [1233, 1710], traditions: [1085, 1582], galerie: [1074, 1622], gestes: [979, 1378], contributions: [1009, 1686] },
    en: { hero: [1009, 1380], recit: [1195, 1602], traditions: [1299, 1740], galerie: [1074, 1622], gestes: [979, 1376], contributions: [1009, 1688] },
    es: { hero: [1009, 1380], recit: [1270, 1674], traditions: [1219, 1694], galerie: [1074, 1622], gestes: [979, 1378], contributions: [1009, 1686] },
  },
  "africain-intemporel": {
    fr: { hero: [1009, 1380], recit: [1224, 1628], traditions: [1065, 1566], galerie: [1074, 1662], gestes: [1017, 1378], contributions: [1010, 2000] },
    en: { hero: [1009, 1380], recit: [1237, 1664], traditions: [1270, 1678], galerie: [1074, 1662], gestes: [1017, 1378], contributions: [1009, 2002] },
    es: { hero: [1009, 1380], recit: [1260, 1674], traditions: [1194, 1676], galerie: [1074, 1662], gestes: [1017, 1378], contributions: [1010, 2002] },
  },
  "chretien-epure": {
    fr: { hero: [1009, 1380], recit: [1195, 1636], traditions: [1129, 1622], galerie: [1074, 1620], gestes: [979, 1378], contributions: [1010, 1686] },
    en: { hero: [1009, 1380], recit: [1195, 1566], traditions: [1299, 1666], galerie: [1074, 1622], gestes: [979, 1376], contributions: [1009, 1688] },
    es: { hero: [1009, 1380], recit: [1195, 1636], traditions: [1222, 1662], galerie: [1073, 1620], gestes: [980, 1378], contributions: [1009, 1688] },
  },
  "chretien-intemporel": {
    fr: { hero: [1009, 1380], recit: [1189, 1594], traditions: [1065, 1566], galerie: [1073, 1668], gestes: [1018, 1376], contributions: [1010, 2002] },
    en: { hero: [1009, 1380], recit: [1237, 1594], traditions: [1229, 1604], galerie: [1073, 1668], gestes: [1018, 1378], contributions: [1010, 2002] },
    es: { hero: [1009, 1380], recit: [1189, 1638], traditions: [1197, 1644], galerie: [1074, 1668], gestes: [1017, 1378], contributions: [1010, 2002] },
  },
  "indien-epure": {
    fr: { hero: [1009, 1380], recit: [1233, 1674], traditions: [1129, 1694], galerie: [1074, 1622], gestes: [979, 1376], contributions: [1010, 1688] },
    en: { hero: [1009, 1380], recit: [1195, 1640], traditions: [1299, 1774], galerie: [1074, 1620], gestes: [979, 1378], contributions: [1009, 1686] },
    es: { hero: [1009, 1380], recit: [1233, 1710], traditions: [1263, 1734], galerie: [1074, 1622], gestes: [979, 1378], contributions: [1010, 1686] },
  },
  "indien-intemporel": {
    fr: { hero: [1009, 1380], recit: [1224, 1628], traditions: [1108, 1678], galerie: [1073, 1668], gestes: [1018, 1378], contributions: [1010, 2002] },
    en: { hero: [1009, 1380], recit: [1237, 1628], traditions: [1269, 1712], galerie: [1073, 1668], gestes: [1018, 1378], contributions: [1010, 2002] },
    es: { hero: [1009, 1380], recit: [1224, 1674], traditions: [1237, 1680], galerie: [1074, 1670], gestes: [1017, 1376], contributions: [1010, 2002] },
  },
  "juif-epure": {
    fr: { hero: [1009, 1380], recit: [1233, 1674], traditions: [1129, 1656], galerie: [1074, 1622], gestes: [979, 1378], contributions: [1010, 1686] },
    en: { hero: [1009, 1380], recit: [1233, 1676], traditions: [1299, 1740], galerie: [1074, 1620], gestes: [979, 1378], contributions: [1009, 1688] },
    es: { hero: [1009, 1380], recit: [1233, 1710], traditions: [1222, 1698], galerie: [1073, 1620], gestes: [980, 1378], contributions: [1009, 1688] },
  },
  "juif-intemporel": {
    fr: { hero: [1009, 1380], recit: [1224, 1628], traditions: [1108, 1640], galerie: [1073, 1668], gestes: [1018, 1378], contributions: [1010, 2002] },
    en: { hero: [1009, 1380], recit: [1272, 1664], traditions: [1272, 1678], galerie: [1073, 1668], gestes: [1018, 1378], contributions: [1010, 2002] },
    es: { hero: [1009, 1380], recit: [1224, 1708], traditions: [1197, 1682], galerie: [1074, 1668], gestes: [1017, 1378], contributions: [1010, 2002] },
  },
  "musulman-epure": {
    fr: { hero: [1009, 1380], recit: [1233, 1674], traditions: [1129, 1656], galerie: [1074, 1622], gestes: [979, 1378], contributions: [1010, 1686] },
    en: { hero: [1009, 1380], recit: [1158, 1566], traditions: [1299, 1704], galerie: [1074, 1620], gestes: [979, 1378], contributions: [1010, 1688] },
    es: { hero: [1009, 1380], recit: [1195, 1636], traditions: [1222, 1770], galerie: [1073, 1622], gestes: [980, 1378], contributions: [1009, 1686] },
  },
  "musulman-intemporel": {
    fr: { hero: [1009, 1380], recit: [1224, 1664], traditions: [1108, 1602], galerie: [1073, 1668], gestes: [1018, 1378], contributions: [1010, 2002] },
    en: { hero: [1009, 1380], recit: [1200, 1594], traditions: [1229, 1642], galerie: [1074, 1668], gestes: [1017, 1378], contributions: [1010, 2002] },
    es: { hero: [1009, 1380], recit: [1189, 1638], traditions: [1197, 1714], galerie: [1074, 1668], gestes: [1017, 1376], contributions: [1010, 2002] },
  },
  "universel-epure": {
    fr: { hero: [1009, 1380], recit: [1148, 1566], traditions: [1010, 1724], galerie: [1073, 1560], gestes: [1009, 1382], contributions: [1009, 1686] },
    en: { hero: [1009, 1380], recit: [1148, 1566], traditions: [1010, 1690], galerie: [1073, 1560], gestes: [1009, 1382], contributions: [1009, 1686] },
    es: { hero: [1009, 1380], recit: [1148, 1640], traditions: [1010, 1688], galerie: [1073, 1560], gestes: [1009, 1382], contributions: [1009, 1688] },
  },
  "universel-intemporel": {
    fr: { hero: [1009, 1380], recit: [1010, 2132], traditions: [1010, 1644], galerie: [1074, 1560], gestes: [1012, 1382], contributions: [1010, 2002] },
    en: { hero: [1009, 1380], recit: [1010, 2040], traditions: [1010, 1636], galerie: [1074, 1560], gestes: [1012, 1382], contributions: [1010, 2000] },
    es: { hero: [1009, 1380], recit: [1010, 2216], traditions: [1045, 1668], galerie: [1073, 1560], gestes: [1012, 1382], contributions: [1010, 2002] },
  },
};
