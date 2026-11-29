"""Propostas da IA aguardando confirmacao.

Ficam NO SERVIDOR (em memoria, igual ao tempo real: rode com UM worker). O
navegador so conhece o id da proposta: quem confirma nao pode alterar o que
sera executado. Cada pessoa tem no maximo uma proposta valida (a mais nova), e
ela expira sozinha.
"""

import time
import uuid
from dataclasses import dataclass

from config import AI_PROPOSAL_TTL_SECONDS
from schemas.ai import ProposedAction


@dataclass
class StoredProposal:
    id: str
    user_id: str
    actions: list[ProposedAction]
    expires_at: float  # segundos desde 1970


class ProposalBook:
    def __init__(self, ttl: float, clock=time.time) -> None:
        self.ttl = ttl
        self.clock = clock  # substituivel nos testes
        self._items: dict[str, StoredProposal] = {}

    def reset(self) -> None:
        self._items.clear()

    def _purge(self) -> None:
        now = self.clock()
        for key in [k for k, p in self._items.items() if p.expires_at <= now]:
            del self._items[key]

    def add(self, user_id: str, actions: list[ProposedAction]) -> StoredProposal:
        self._purge()
        for key in [k for k, p in self._items.items() if p.user_id == user_id]:
            del self._items[key]  # a proposta nova substitui a anterior
        proposal = StoredProposal(
            id=f"prop-{uuid.uuid4().hex[:10]}",
            user_id=user_id,
            actions=actions,
            expires_at=self.clock() + self.ttl,
        )
        self._items[proposal.id] = proposal
        return proposal

    def take(self, proposal_id: str, user_id: str) -> StoredProposal | None:
        """Entrega e remove a proposta (so quem a pediu, e uma unica vez)."""
        self._purge()
        proposal = self._items.get(proposal_id)
        if proposal is None or proposal.user_id != user_id:
            return None
        del self._items[proposal_id]
        return proposal


book = ProposalBook(AI_PROPOSAL_TTL_SECONDS)
