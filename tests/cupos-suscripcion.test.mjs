import test from "node:test";
import assert from "node:assert/strict";
import { LIMITES, vigentes } from "../src/lib/limites.ts";
import { ultimoDia } from "../src/lib/suscripcion.ts";

test("el seguimiento con plantilla admite saldo propio sin modificar planes anteriores", () => {
  const plan = { limites: { seguimientos: 50, mensajes_ia: 1000 } };
  assert.ok(LIMITES.some(c => c.clave === "seguimientos_plantilla"));
  assert.equal("seguimientos_plantilla" in vigentes(plan, {}), false);
  for (const limite of [0, 50, null]) {
    assert.deepEqual(vigentes(plan, { seguimientos_plantilla: limite }),
      { seguimientos: 50, mensajes_ia: 1000, seguimientos_plantilla: limite });
  }
});

test("la cobertura anual es inclusiva y contempla el cambio de año y febrero bisiesto", () => {
  assert.equal(ultimoDia("2026-12-30", "anual"), "2027-12-29");
  assert.equal(ultimoDia("2028-02-29", "anual"), "2029-02-28");
  assert.equal(ultimoDia("2027-01-31", "mensual"), "2027-02-28");
  assert.equal(ultimoDia("2028-01-31", "mensual"), "2028-02-29");
});

import { calendarioAnual, paraCobrar, mensajeDeCobro, textoDeVencimiento } from "../src/lib/suscripcion.ts";

test("las cuotas distribuyen centavos y respetan el último día del mes", () => {
  assert.deepEqual(calendarioAnual("2027-08-31",490.01,2),[
    { vencimiento:"2027-08-31", importe:"245.00" }, { vencimiento:"2028-02-29", importe:"245.01" }
  ]);
  assert.equal(calendarioAnual("2027-01-31",500,12).reduce((s,c) => s+Math.round(Number(c.importe)*100),0),50000);
});

test("Cobros y WhatsApp toman la cuota pendiente, conservando el precio del plan", () => {
  const t = { nombre:"Local", ciclo:"anual", cuenta:{ estado:"vencida", vence:"2027-06-30", precio:490, moneda:"USD",
    acuerdo:{ moneda:"USD", proximo:"2027-07-01", cuotas:[{saldo:"0.00"},{saldo:"140.25", vencimiento:"2027-07-01"},{saldo:"50.00", vencimiento:"2027-10-01"}] } } };
  const [siguiente] = paraCobrar([t],false,"2027-07-01");
  assert.equal(siguiente.cuenta.precio,140.25);
  assert.equal(siguiente.cuenta.estado,"al_dia");
  assert.equal(t.cuenta.precio,490);
  assert.match(mensajeDeCobro(siguiente,{}),/cuota anual.*01\/07\/2027.*140,25/);
  assert.match(textoDeVencimiento(siguiente),/140,25 de la cuota/);
  assert.deepEqual(paraCobrar([t],true,"2027-07-02").map(c => c.cuenta.estado),["vencida","al_dia"]);
  assert.equal(paraCobrar([{...t,cuenta:{...t.cuenta,estado:"baja"}}])[0].cuenta.estado,"baja");
});
