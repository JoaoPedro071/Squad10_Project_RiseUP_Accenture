"use client";

import { useState, type FormEvent } from "react";
import {
  ApiError, askAssistant, cancelProposal, confirmProposal,
  type Proposal, type Turn,
} from "@/services/api";

const button = "interactive rounded-md border border-border px-4 py-2 font-bold disabled:opacity-50";

export default function AssistantChat() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send(event: FormEvent) {
    event.preventDefault();
    const message = draft.trim();
    if (!message || busy || proposal) return;
    setBusy(true);
    setError("");
    try {
      const answer = await askAssistant(message, turns.slice(-6));
      const text = [answer.reply, ...(answer.proposal ? answer.rejected : [])].join("\n");
      setTurns([...turns, { role: "user", text: message }, { role: "assistant", text }]);
      setDraft("");
      setProposal(answer.proposal);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Falha de conexão ao enviar o pedido.");
    } finally {
      setBusy(false);
    }
  }

  async function decide(confirm: boolean) {
    if (!proposal || busy) return;
    setBusy(true);
    setError("");
    try {
      let text = "Proposta cancelada.";
      if (confirm) {
        const { results } = await confirmProposal(proposal.id);
        text = results.map(r => r.ok ? `Aplicado: ${r.summary}` : `${r.summary} — ${r.error}`).join("\n");
      } else {
        await cancelProposal(proposal.id);
      }
      setTurns([...turns, { role: "assistant", text }]);
      setProposal(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Conexão interrompida. Confira a planta para verificar o estado das telas.");
      if (err instanceof ApiError && [404, 409].includes(err.status)) setProposal(null);
    } finally {
      setBusy(false);
    }
  }

  return <div className="space-y-5">
    <div role="log" aria-label="Conversa" className="space-y-3">
      {turns.map((turn, i) => <div key={i} className="rounded-lg border border-border bg-card p-4">
        <strong className="text-sm text-accent-light">{turn.role === "user" ? "Você" : "Assistente"}</strong>
        <p className="mt-1 whitespace-pre-wrap break-words">{turn.text}</p>
      </div>)}
    </div>
    {proposal && <section className="space-y-3 rounded-lg border border-accent bg-card p-5">
      <h2 className="text-xl font-bold">Revisar proposta</h2>
      <ul className="list-disc space-y-2 pl-5">{proposal.actions.map((action, i) => <li key={i}>
        {action.summary}
        {action.warnings.map((warning, j) => <p key={j} className="text-amber-400">{warning}</p>)}
      </li>)}</ul>
      <p className="text-sm text-muted">Disponível até {new Date(proposal.expiresAt).toLocaleTimeString("pt-BR")}.</p>
      <div className="flex gap-3">
        <button className={button + " bg-accent text-white"} disabled={busy} onClick={() => decide(true)}>Confirmar</button>
        <button className={button} disabled={busy} onClick={() => decide(false)}>Cancelar</button>
      </div>
    </section>}
    {error && <p role="alert">{error}</p>}
    {busy && <p role="status">Aguardando resposta…</p>}
    <form onSubmit={send} className="space-y-2">
      <label htmlFor="pedido" className="block font-bold">Seu pedido</label>
      <textarea id="pedido" rows={3} maxLength={500} value={draft} disabled={busy || !!proposal}
        onChange={event => setDraft(event.target.value)} placeholder="Ex.: coloque Inteligência Artificial na recepção"
        className="w-full rounded-lg border border-border bg-card p-3" />
      <button disabled={busy || !!proposal || !draft.trim()} className={button + " bg-accent text-white"}>Enviar pedido</button>
    </form>
  </div>;
}
