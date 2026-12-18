# AtlasClub Campus (`club.atlashub.si`) — Pacote de Produção & Centralização

Este diretório prepara o **AtlasClub** (baseado em **LearnHouse**, licença **AGPL-3.0** preservada integralmente na raiz) para operar como a **Casa Única Comercial** em **`https://club.atlashub.si`**.

## Estrutura de Ofertas (Free + Pago em 1 Único Campus)

Em vez de manter múltiplos sites isolados, todas as ofertas vivem sob o mesmo registo de membro em `club.atlashub.si`, segmentadas por **Comunidades** e **UserGroups**:

| Código Oferta (`pay.atlas-si.com`) | UserGroup LearnHouse | Acesso | Descrição |
|---|---|---|---|
| `club_free_pt` | `club-free-pt` | **Free** | Comunidade Free · Genesis (Português) |
| `club_free_fr` | `club-free-fr` | **Free** | Comunidade Free · France (Français) |
| `club_premium` | `club-premium` | **Pago** | Comunidade Premium + Biblioteca + Calls |
| `course_atlas_harness` | `courses-pro` | **Pago** | Cursos Pagos · Formação Atlas-Harness |
| `mentorship_vip` | `mentorship-vip` | **Pago** | Mentorias Pagas · Executivos & Implementação |
| `projects_lab` | `projects-lab` | **Pago / B2B** | Projetos & Atlas Lab (Turmas e Clientes) |

## Integração com o Ecossistema Atlas

- **Matrículas Automáticas (`pay.atlas-si.com`):** Toda compra ou cancelamento na **Hotmart**, **Whop.com**, **Checkout Direto** ou **CRM (`crm.atlas-si.com`)** provisiona/revoga automaticamente o membro no UserGroup correspondente via API REST (`/api/v1/`).
- **Antena ao Vivo (`radar.atlashub.si`):** Pode ser referenciada ou embutida como recurso externo dentro das comunidades Free e Premium para retenção diária.

## Como subir na VPS

1. Copie `.env.club.atlashub.si.example` para `.env` e preencha senhas/chaves reais.
2. Suba o stack:
   ```bash
   docker compose --env-file .env -f docker-compose.club.yml up -d --build
   ```
3. Configure o proxy Caddy com `Caddyfile.club.atlashub.si`.
4. Rode o bootstrap de UserGroups para gerar os IDs reais e atualizar `offers.json` no `AtlasPayBridge`:
   ```bash
   python3 seed_campus.py --api-url https://club.atlashub.si/api/v1 --email admin@atlashub.si --password "SUA_SENHA"
   ```

## Operação editorial e agentes — V3.3

- [Manual de operação do Club](../../docs/atlas/AGENTS_OPERATIONS.md)
- [Playbook de API e permissões dos agentes](../../docs/atlas/AGENT_API_PLAYBOOK.md)
- [Contrato de membership, publicação e indexação](../../docs/atlas/MEMBERSHIP_AND_CONTENT.md)
- [Release e procedimento seguro de produção](../../docs/atlas/PRODUCTION_RELEASE_V3_3.md)

A arquitetura de ofertas e integrações acima é intenção de produto: a ativação de pagamentos, matrículas automáticas e grupos requer configuração e verificação no tenant; Premium permanece em preparação. Não executar o bootstrap ou a criação de um segundo stack sobre uma instalação existente, nem passar senhas reais na linha de comando (histórico/processos). Usar o procedimento de release, credenciais injetadas por secret store e um operador autorizado.
