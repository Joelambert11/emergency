/* Vademécum de oftalmología: [grupo, principio activo, preservante, nombre comercial, forma].
   formulas(m, v) arma las fórmulas para copiar; lo que falte (v.ojo, v.horas, v.dias, v.frascos) queda como raya. */
const Oftalmo = (() => {
const LISTA = [
  ["Lubricantes", "Polietilenglicol 0,4 % + Propilenglicol 0,3 % + Hidroxipropil guar", "Polyquad-1", "Systane Ultra (Alcon)", "sol"],
  ["Lubricantes", "Polietilenglicol 0,4 % + Propilenglicol 0,3 % + Hialuronato de sodio", "", "Systane HA (Alcon)", "sol"],
  ["Lubricantes", "Polietilenglicol 0,4 % + Propilenglicol 0,3 %", "Libre de preservantes", "Glicolub Ultra (TQ)", "sol"],
  ["Lubricantes", "Hialuronato de sodio 0,4 %", "Libre de preservantes", "Lagricel (Sophia)", "sol"],
  ["Lubricantes", "Hialuronato de sodio 0,4 %", "Libre de preservantes", "Lagricel PF (Sophia)", "sol"],
  ["Lubricantes", "Hialuronato de sodio 0,4 %", "Cloruro de benzalconio", "HialTears (Sophia)", "sol"],
  ["Lubricantes", "Carboximetilcelulosa 0,5 %", "Cloruro de benzalconio", "Carmelub Tears (TQ)", "sol"],
  ["Lubricantes", "Carboximetilcelulosa 1 %", "", "Freegen GEL (Sophia)", "gel"],
  ["Lubricantes", "Carboximetilcelulosa 1 %", "", "Carmelub Tears Gel (TQ)", "gel"],
  ["Lubricantes", "Carboximetilcelulosa 1 % + Glicerina 0,9 %", "", "Optive Liquigel", "gel"],
  ["Lubricantes", "Condroitin sulfato 0,18 % + Hialuronato de sodio 0,1 %", "Libre de preservantes", "Humylub PF (Sophia)", "sol"],
  ["Lubricantes", "Condroitin sulfato 0,18 % + Hialuronato de sodio 0,1 %", "Cloruro de benzalconio", "Humylub (Sophia)", "sol"],
  ["Antibióticos", "Moxifloxacino 0,5 %", "", "Quimox (Ophta)", "sol"],
  ["Antibióticos", "Moxifloxacino 0,5 %", "", "Oftamox (TQ)", "sol"],
  ["Antibióticos", "Azitromicina 1,5 %", "", "Meibos (Ophta)", "sol"],
  ["Antibióticos", "Oxitetraciclina 5 mg/g + Polimixina B 10.000 UI/g", "", "Oxyoftal (TQ)", "ung"],
  ["Antibióticos", "Tobramicina 0,3 %", "", "Tobraoftal (TQ)", "sol"],
  ["Corticoides", "Fluorometolona 0,1 %", "Ácido sórbico", "Flu-Sure (Ophta)", "sol"],
  ["Corticoides", "Fluorometolona 0,1 %", "Cloruro de benzalconio", "Flumetol NF (Sophia)", "sol"],
  ["Corticoides", "Loteprednol 0,2 %", "", "Oftaprednol (TQ)", "sol"],
  ["Corticoides", "Prednisolona acetato 1 %", "", "Cortioftal (TQ)", "sol"],
  ["Corticoides", "Prednisolona acetato 1 %", "Cloruro de benzalconio", "Proxten Plus (Ophta)", "sol"],
  ["Corticoides", "Prednisolona acetato 1 %", "Cloruro de benzalconio", "Sophipren (Sophia)", "sol"],
  ["Antibiótico con corticoide", "Tobramicina 0,3 % + Dexametasona 0,1 %", "Cloruro de benzalconio", "Trazidex solución oftálmica (Sophia)", "sol"],
  ["Antibiótico con corticoide", "Tobramicina 0,3 % + Dexametasona 0,1 %", "", "Tobraoftal D (TQ)", "sol"],
  ["Antibiótico con corticoide", "Tobramicina 0,3 % + Dexametasona 0,1 %", "", "Trazidex ungüento oftálmico (Sophia)", "ung"],
  ["Antibiótico con corticoide", "Ciprofloxacino 0,3 % + Dexametasona 0,1 %", "Cloruro de benzalconio", "Sophixin DX (Sophia)", "sol"],
  ["Hipotensores oculares", "Dorzolamida 2 % + Timolol 0,5 % + Brimonidina 0,2 %", "Cloruro de benzalconio", "Krytantek (Sophia)", "sol"],
  ["Hipotensores oculares", "Dorzolamida 2 % + Timolol 0,5 % + Brimonidina 0,2 %", "Libre de preservantes", "Krytantek PF (Sophia)", "sol"],
  ["Hipotensores oculares", "Dorzolamida 2 % + Timolol 0,5 %", "Cloruro de benzalconio", "Dortim (Ophta)", "sol"],
  ["Hipotensores oculares", "Dorzolamida 2 % + Timolol 0,5 %", "Libre de preservantes", "Eliptic (Sophia)", "sol"],
  ["Hipotensores oculares", "Latanoprost 0,005 %", "Libre de preservantes", "Kairós PF (Ophta)", "sol"],
  ["Antialérgicos", "Olopatadina 0,2 %", "Cloruro de benzalconio", "Olodina (Ophta)", "sol"],
  ["Antialérgicos", "Olopatadina 0,2 %", "Libre de preservantes", "Olodina PF (Ophta)", "sol"],
  ["Antiinflamatorios (AINE)", "Bromfenaco 0,09 %", "Cloruro de benzalconio", "Zebesten (Sophia)", "sol"],
  ["Antiinflamatorios (AINE)", "Nepafenaco 0,1 %", "", "Nepaoftal (TQ)", "sol"]
];
const FORMA = { sol: ["Solución oftálmica", "frasco", "Aplicar 1 gota"], gel: ["Gel oftálmico", "tubo", "Aplicar 1 dosis"], ung: ["Ungüento oftálmico", "tubo", "Aplicar 1 dosis"] };
const formulas = ([g, p, pres, , f], v = {}) => {
  const [forma, envase, ap] = FORMA[f], libre = /libre/i.test(pres) ? " libre de preservantes" : "", lub = g === "Lubricantes", hip = g === "Hipotensores oculares";
  const n = v.frascos || (lub ? "6" : /Antibi/.test(g) ? "1" : "—"), ojo = v.ojo || (lub ? "ambos ojos" : "OJO —"), dias = v.dias ? `${v.dias} ${v.dias === "1" ? "día" : "días"}` : lub ? "6 meses" : "— días";
  const cab = `${p}. ${forma}${libre}. #${n} ${n === "1" ? envase : envase + "s"}. `;
  const latan = /Latanoprost/.test(p), cada = latan ? "en la noche, antes de dormir," : lub && f === "gel" && !v.horas ? "cada noche" : `cada ${v.horas || (lub ? "6" : hip ? "12" : g === "Antialérgicos" ? "24" : "—")} horas`;
  const r = [["", `${cab}${ap} ${cada} en ${ojo}. Tratamiento por ${dias}.`]];
  if (g === "Corticoides") r.push(["Con descenso", `${cab}${ap} cada 8 horas en ${ojo} por 1 semana, luego cada 12 horas por 1 semana, luego cada 24 horas por 1 semana y suspender. Tratamiento por 3 semanas.`]);
  return r;
};
const AVISO = { "Corticoides": "Con concepto de oftalmología: descarta queratitis herpética y vigila la presión intraocular.", "Antibiótico con corticoide": "Con concepto de oftalmología: descarta queratitis herpética y vigila la presión intraocular.",
  "Hipotensores oculares": "Timolol: contraindicado en asma, EPOC grave, bradicardia y bloqueo AV. Dorzolamida: precaución con alergia a sulfas.", "Antiinflamatorios (AINE)": "Uso corto: pueden causar daño corneal en ojo seco o cirugía reciente." };
return { LISTA, formulas, AVISO, GRUPOS: [...new Set(LISTA.map(x => x[0]))] };
})();
if (typeof module !== "undefined") module.exports = Oftalmo;
