import React, { useState } from 'react';
import { PackagePlus, Check, ShieldCheck, MessageCircle, Zap, Layers } from 'lucide-react';
import { formatCOP } from '../utils/formatters';

export default function CombosAndSteps({ combos, onAddCombo, deliveryTime, supportSchedule }) {
  const [addedComboId, setAddedComboId] = useState(null);

  const handleAdd = (combo) => {
    onAddCombo(combo);
    setAddedComboId(combo.id);
    setTimeout(() => setAddedComboId(null), 1500);
  };

  return (
    <>
      {/* Combos Section */}
      <section id="combos" className="scroll-mt-28 mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="glass-panel relative overflow-hidden rounded-3xl border border-purple-500/20 p-6 sm:p-10">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-purple-600/20 blur-[100px]" />

          <div className="relative flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/40 bg-purple-500/15 px-3 py-1 font-mono-num text-[11px] font-bold uppercase tracking-wider text-purple-300">
                <Layers className="h-3.5 w-3.5" />
                Combos SOLTECH
              </span>
              <h2 className="mt-2.5 font-display text-2xl font-bold text-white sm:text-3xl">
                Arma tu Combo y Ahorra más
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Paquetes pre-armados con descuento inmediato para llevar varias plataformas.
              </p>
            </div>
          </div>

          <div className="relative mt-7 grid gap-5 md:grid-cols-3">
            {combos.map((combo) => {
              const isAdded = addedComboId === combo.id;
              return (
                <div
                  key={combo.id}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-slate-950/75 p-5 hover:border-white/25 transition"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="rounded-lg px-2.5 py-1 font-mono-num text-[11px] font-bold text-white"
                        style={{
                          backgroundColor: `${combo.accentColor}2E`,
                          border: `1px solid ${combo.accentColor}77`,
                        }}
                      >
                        {combo.tag}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-lg font-bold text-white">
                      {combo.name}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-slate-400">
                      {combo.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-end justify-between border-t border-white/10 pt-4">
                    <div>
                      <span className="font-mono-num text-xs text-slate-500 line-through">
                        {formatCOP(combo.regularPrice1m)}
                      </span>
                      <div className="flex items-baseline gap-1">
                        <span className="font-mono-num text-2xl font-bold text-white">
                          {formatCOP(combo.price1m)}
                        </span>
                        <span className="text-xs text-slate-400">COP</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAdd(combo)}
                      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
                        isAdded
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-white text-slate-950 hover:bg-purple-200'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="h-4 w-4" />
                          ¡Añadido!
                        </>
                      ) : (
                        <>
                          <PackagePlus className="h-4 w-4" />
                          Añadir Combo
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works & Guarantees */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-5 md:grid-cols-3">
          <div className="glass-panel rounded-2xl p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
              <Zap className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-base font-bold text-white">
              1. Explora y Añade al Carrito
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-400 leading-relaxed">
              Mira los tráilers en tendencia, elige planes de 1 o 3 meses (1 pantalla) y suma cuantas plataformas quieras.
            </p>
          </div>

          <div className="glass-panel rounded-2xl p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
              <MessageCircle className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-base font-bold text-white">
              2. Finaliza en WhatsApp
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-400 leading-relaxed">
              Ingresa tu nombre y método de pago (Nequi, Bancolombia, Daviplata, etc.). Tu pedido llega listo y ordenado por WhatsApp.
            </p>
          </div>

          <div className="glass-panel rounded-2xl p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/15 text-purple-300 border border-purple-400/30">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-base font-bold text-white">
              3. Entrega en {deliveryTime}
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-400 leading-relaxed">
              Recibes tus credenciales y soporte garantizado durante todo el plan. Horario: {supportSchedule}.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
