# Implantação do RiseUP em uma EC2

Use um servidor Ubuntu com Docker Engine e o plugin Compose e dois nomes DNS apontados para o IPv4 público do servidor. Preencha DASHBOARD_HOST e PLAYER_HOST com nomes distintos, sem protocolo ou barra. O grupo de segurança deve permitir TCP 80 e 443 para o público e, se usar SSH, TCP 22 para o IP do administrador. Confira o orçamento disponível na conta AWS antes de criar recursos.

## Publicação

Na raiz da revisão que contém compose.yaml, execute:

```sh
umask 077
cp -n .env.example .env
nano .env
docker compose config --quiet
docker compose build api
docker compose build dashboard
docker compose build player
docker compose up -d
docker compose ps
docker compose exec api python manage.py ai-check
docker compose exec api python manage.py create-user --name "João Pedro" --email seu-email@exemplo.com --role coordination
```

Use o identificador de modelo disponível para a sua chave. O ai-check faz duas chamadas reais. Confira se a segunda retornou uma função e se a latência atende à demonstração. A senha do dashboard é solicitada no terminal. A chave Gemini fica no ambiente do serviço api. As URLs públicas são incorporadas aos front-ends no build. Refaça o build após alterar os nomes DNS.

## Verificação da demonstração

1. Acesse /api/health pelo domínio HTTPS do dashboard. Faça login e abra Telas. Copie o endereço do player de uma tela cadastrada e abra-o em outro dispositivo.
2. Confira se essa tela aparece online. Anote o conteúdo inicial. Abra Assistente e peça uma experiência ativa do catálogo para essa tela pelo nome.
3. Confira os alvos e avisos no cartão. O player deve manter o conteúdo inicial. Cancele e verifique novamente.
4. Faça o pedido outra vez e confirme. Confira o resultado por ação, a planta e a mudança no player sem recarregar.
5. Como Coordenação, abra /api/ai/events na mesma sessão para consultar modelo, usage e latency_ms. Registre os resultados reais dos seis pedidos de avaliação. Guarde somente os dados necessários para a apresentação.

Para diagnosticar erros use `docker compose logs --tail=80 caddy api dashboard player`. O SQLite e os certificados usam volumes nomeados. Mantenha um único processo da API, pois as propostas pendentes e as conexões WebSocket são mantidas em memória. Após uma reinicialização, faça novamente os pedidos pendentes.

## Demonstração pelo Codespace existente

No Codespace, mantenha GEMINI_API_KEY em um secret de ambiente ou em backend/.env. O script também aceita .env da raiz. Execute na raiz:

```sh
bash deploy/codespace.sh
bash deploy/codespace.sh exec api python manage.py ai-check
bash deploy/codespace.sh exec api python manage.py create-user --name "João Pedro" --email seu-email@exemplo.com --role coordination
```

Em **Ports**, encaminhe **8080** (dashboard e API autenticada) e **8081** (player), mantenha o protocolo interno HTTP e escolha a visibilidade **Public** para compartilhar. Abra os dois endereços HTTPS impressos pelo script em uma janela anônima. A plataforma ficará acessível enquanto o Codespace estiver em execução. O player da recepção usa `?client=cli-3`.
