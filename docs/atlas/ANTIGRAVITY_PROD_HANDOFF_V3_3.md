# AC-CLUB-PROD-001 — Antigravity: validação e lançamento do AtlasClub V3.3

**Data:** 2026-12-18 | **Prioridade:** P0 | **Responsável proposto:** Antigravity (acesso autorizado à AtlasDesk-AWS).
**Objetivo:** lançar a versão visual nativa LearnHouse no domínio oficial, preservando todos os dados e funcionalidades existentes. A execução tem autorização do owner para o rollout web, sujeita às gates abaixo. Não é uma autorização para reestruturar infraestrutura, executar migrações ou ativar novas ofertas.

> **Pre-flight 2026-12-18:** a produção usa `default`, modo single-tenant. A release original abaixo é evidência histórica e NÃO deve ser publicada neste tenant sem a correção. Seguir [V3.3.1 — correção single/default](SINGLE_TENANT_DEFAULT_HOTFIX_V3_3_1.md), com SHA aprovado após CI e backup verificado; todas as restrições de preservação e smoke continuam válidas.

## 1. Versão imutável e evidências verificadas

- Repo: https://github.com/AtlasHub-Si/Atlas-Club (branch main).
- SHA EXATO da release de código: `a7e1f1bfaacf46e2fc253e56c2419fe47fd6251c`.
- Head de documentação auditado: `145cc7e2f34c8558f886154dadce1f61e35f8c51` (apenas 7 ficheiros de documentação/contrato JSON; nenhum código da aplicação alterado).
- PR head validado: `3e69e5173ec0494ebb8d77e715bd879dc5093f34`. [Lint e TypeScript](https://github.com/AtlasHub-Si/Atlas-Club/actions/runs/50175634933) passaram; [Web Tests](https://github.com/AtlasHub-Si/Atlas-Club/actions/runs/50175634819) confirmaram 481 pass / 0 fail (44 ficheiros), incluindo integridade do motor e configuração de membership.
- [Build em main](https://github.com/AtlasHub-Si/Atlas-Club/actions/runs/50176640115) completou os builds amd64, arm64 e standalone web/API/collab, mais manifest multiarch.
- Imagem de stack all-in-one publicada: `ghcr.io/atlashub-si/atlas-clubos@sha256:b5fc7c7e5bafc361bd363a0c94bff4562bd677ec83b56ba37d0d99e55ffd2726`, tag `main-a7e1f1b`. Os builds standalone da CI foram **build-only**, não foram publicados aí. **Se a produção tem serviços separados, não substituir o container web pela imagem all-in-one.** Construir standalone a partir de apps/web no SHA exato.
- [Notify Infrastructure](https://github.com/AtlasHub-Si/Atlas-Club/actions/runs/50176640244) terminou, mas passo Send repository dispatch foi SKIPPED. Não houve prova de deploy automático.
- Preview visual isolado: https://atlasclub-living-preview.vercel.app (não contém API/membros reais). Domínio alvo: https://club.atlashub.si, EC2 AtlasDesk-AWS confirmada como arquitetura planeada. Verificar a máquina e instalação efetivamente ativas.
- A release de frontend é candidata qualificada a PROD. Não declarar a plataforma feature-complete: ainda faltam publicação/indexação individual de documentos, gate do download Free e retorno ao conteúdo pós-adesão; teste autenticado real e GPU compatível ainda são gates. A secção Premium é apenas informativa. Ver [MEMBERSHIP_AND_CONTENT.md](MEMBERSHIP_AND_CONTENT.md).

## 2. Fase PRE-FLIGHT (sem alterar a produção)

1. Identificar host AtlasDesk-AWS e instalação que responde por club.atlashub.si. Verificar HTTP/TLS, API, proxy, container ativo, organização real e baseline visual. Identificar Docker Compose project, service e working_dir/config_files pelas **labels** do container. O exemplo `atlas/club-si/docker-compose.club.yml` indica nomes atlasclub-web (host 3010), api (1348), collab (4000), db, redis e Caddy; é uma referência, NÃO uma autorização para criar novo stack nem prova da configuração live.
2. Capturar data, git SHA do checkout se rastreável, image ID e status de todos os serviços AtlasClub, rede/volumes e health. Verificar free disk/memory, espaço para build e rollback. Não mostrar .env, tokens, DB URLs, cookies, chaves ou informação de membros. Não inspecionar serviços alheios além da disponibilidade indispensável para evitar impacto.
3. Confirmar que o backend e o frontend atuais são compatíveis com a release pretendida; obter versão real da API, comparar rotas/feature flags e realizar leitura autorizada, sem alterações. Se for necessário atualizar API, executar migration, resolver incompatibilidade ou alterar rede, STOP e reportar para aprovação específica. A release a7e1f1b não altera código de API/DB relativamente à sua base anterior, mas a versão efetivamente em PROD pode ser mais antiga.
4. Garantir backup protegido, verificável e consistente de PostgreSQL, media/volumes necessários e configuração, conforme processo do operador. Registar localização privada, data, método e teste de restauração/validação sem escrever segredos no GitHub. Não fazer restore sobre o live. Guardar config anterior e preservar/taggear imagem anterior para rollback; verificar que pode ser remontada. Sem rollback ou backup válido, STOP.
5. Verificar a licença/notice de componentes incluída; executar scan de dependências/imagem conforme ferramenta de segurança disponível, incluindo vulnerabilidades relevantes e segredos (reportar apenas resumo). O audit sem findings da demo não comprova a segurança de todas as dependências nativas. Bloquear vulnerabilidade crítica explorável, exposição de segredo ou falha de autorização. Não fazer atualizações automáticas de dependências no deploy.
6. Se a produção não for stack separada ou houver mais de um tenant/consumidor afetado, parar e reconciliar abordagem antes de alterar. Não trocar a arquitetura por conveniência.

Leitura inicial exemplificativa (adaptar ao host confirmado; não colar dados sensíveis):
```bash
docker ps --filter name=atlasclub --format '{{.Names}}\t{{.Image}}\t{{.Status}}'
# Usar nome/ID real do serviço web após descoberta:
docker inspect --format '{{.Image}} {{index .Config.Labels "com.docker.compose.project"}} {{index .Config.Labels "com.docker.compose.service"}} {{index .Config.Labels "com.docker.compose.project.working_dir"}} {{index .Config.Labels "com.docker.compose.project.config_files"}}' "$WEB_CONTAINER"
df -h
docker system df
```

## 3. Fase BUILD (sem interromper serviços)

No clone autorizado do repositório, confirmar origem oficial sem mostrar credenciais; fetch e clean worktree separado. Não resetar o checkout ativo nem puxar main flutuante para o live. Se não existir clone, usar checkout autorizado novo em área de build. Adaptar a localização ao host/operador.

```bash
# No clone verificado, reservar uma diretoria NOVA aprovada com espaço.
RELEASE_SHA=a7e1f1bfaacf46e2fc253e56c2419fe47fd6251c
IMAGE=atlasclub-web:v3.3-a7e1f1b
git fetch origin main
git cat-file -e "$RELEASE_SHA^{commit}"
git worktree add --detach "$BUILD_DIR" "$RELEASE_SHA"
test "$(git -C "$BUILD_DIR" rev-parse HEAD)" = "$RELEASE_SHA"
test -z "$(git -C "$BUILD_DIR" status --porcelain)"
docker build --build-arg LEARNHOUSE_PUBLIC=true \
  --label "org.opencontainers.image.revision=$RELEASE_SHA" \
  -t "$IMAGE" -f "$BUILD_DIR/apps/web/Dockerfile" "$BUILD_DIR/apps/web"
docker image inspect --format '{{.Id}} {{index .Config.Labels "org.opencontainers.image.revision"}}' "$IMAGE"
```

Usar o Dockerfile real de produção se o serviço divergir; não copiar .env, segredos ou arquivos privados para build context. Validar arquitetura do host, logs e recursos do build. Preferir pre-smoke em instância web isolada, sem duplicar banco, sem exposição pública nova e sem executar migrações; somente se infraestrutura suportar. Se possível, executar testes UI básicos contra API existente com sessões de teste autorizadas. Se pré-teste não for seguro, planear breve rollout controlado com rollback imediato.

## 4. Ativar somente WEB do stack confirmado

- Preservar proxy, DNS, TLS, portas, roles, DB, API, Redis, collab, SMTP, dados e media. Não rodar `docker compose down`, `down -v`, prune, reset de DB, seed dos grupos, bootstrap ou `up --build` de toda a instalação.
- Confirmar ambiente da nova instância: `NEXT_PUBLIC_ATLAS_CLUBOS_BRAND=true` e slug EXATO `atlas-club`. A implementação usa getConfig/runtime wrapper (NEXT_PUBLIC_* propagado), não apenas variável no build. O novo branding não se aplica a outro tenant. Verificar o artefacto runtime sem imprimir outras variáveis. Não mudar o slug ou criar nova organização para forçar a feature.
- Conservar todos os parâmetros reais do serviço. Usar override mínimo com o nome **real** do service e a imagem construída; se flag ainda não estiver definida, adicionar apenas esta flag ao override. Conservar os arquivos de Compose/config originais e backups.
- Confirmar configuração com `docker compose ... config --quiet` (não imprimir config resolvida). Usar mesmos project-name, project-directory, compose files, env-file e profiles reais, com override por último. O exemplo de comando abaixo é um template; preencher apenas após inspeção:
```bash
# Antes do cutover: taggear image ID anterior com tag local dedicada de rollback.
docker tag "$OLD_WEB_IMAGE_ID" atlasclub-web:rollback-before-v3.3
# Override de release: services.<WEB_SERVICE>.image=atlasclub-web:v3.3-a7e1f1b
# e environment.NEXT_PUBLIC_ATLAS_CLUBOS_BRAND="true" se necessário.
# Usar o wrapper/orquestrador live, se existir, com equivalente a:
# docker compose [argumentos reais] -f [override release] up -d --no-deps --no-build --pull never [WEB_SERVICE]
```
- Evitar alteração simultânea do outro serviço ou instância, usar bloqueio operacional e janela curta. Guardar evidência do novo image ID, label de revisão e estado/health. Uma resposta HTTP 200 isolada NÃO prova deploy correto.

## 5. Testes de smoke e critérios GO/NO-GO

| Teste | Resultado exigido |
|---|---|
| Home oficial HTTPS | Nova experiência Living Core, seis universos, cards e membership visíveis, sem erros JS críticos nem carregamento bloqueado. A landing nativa existente mantém os seus conteúdos; verificar duplicação, hierarquia e scrolldown. |
| Identidade release | Container ativo corresponde à image ID criada, label SHA exata; flag true só no tenant correto; cache não serve bundle anterior. |
| Tubos | Motor WebGL funcional em máquina GPU compatível; fallback Canvas realmente animado sem WebGL; pausa/reduced-motion, navegação e teclado. Sem regressão crítica de performance/mobile. |
| Biblioteca e Academy | /library, pastas, cards/menus, curso real, busca, media e links nativos funcionam; sem links inventados. Preservar Projetos Vivos e Radar/entrada existentes se configurados; não alterar proxy. |
| Login e signup | Abrir /login e /signup, verificar CTA condizente com modo aberto/convite; testar com conta sintética autorizada, email de verificação e sessão. Não criar contas reais de terceiros. Verificar permissões padrão, navegação e ausência de regressão no membro existente. |
| Free/Premium | Free sem cobrança; Premium 'em preparação', sem checkout. Não habilitar grupo pago nem exportação CRM. Testar recurso de demonstração restrito com visitante, Free autorizado, outro tenant e acesso revogado. Não publicar originais privados se gate não provado; esta release não implementa retorno por documento. |
| Social e contactos | Mostrar somente links HTTPS oficiais configurados no tenant; sem inventar handles. Não alterar branding/socials sem aprovação. |
| Indexação e privacidade | Confirmar /search e sitemap existentes, links de cursos/pastas, públicos e privados conforme permissões, nenhum membro/metadata restrita exposto em índice público. Páginas por documento/slug, indexação editorial e fluxo de download permanecem backlog; não os anunciar como disponíveis. |
| Dashboard | Editor/admin autorizado navega e visualiza a biblioteca e cursos; alteração de teste somente em área privada aprovada; não publicar conteúdo real nesta missão. |
| Infra | API, DB, Redis, collab e demais workloads preservados; compare status e logs sanitizados; DNS/TLS intactos. |

Se não houver conta sintética, mecanismo de backup ou acesso aos testes necessários, relatar limitação e não marcar "PROD FINAL VALIDADO". A decisão de exposição pública de funcionalidades não verificadas é NO-GO. Se gate de regressão visual/funcional, segurança ou estabilidade falhar após cutover, rollback imediato. Lacunas de produto explicitamente fora do escopo não justificam inventar funcionalidades nem criar paywall cosmético.

## 6. Rollback e relatório

Rollback: aplicar a configuração anterior verificada com a imagem prévia taggeada, mesmos arquivos/env/projeto, apenas serviço WEB, sem rebuild e sem pull. Remover o override de release ou usar override de rollback com configuração anterior. Revalidar domínio/links/health e confirmar que dados e serviços ficaram intactos. Não restaurar a base de dados só por falha visual. Não apagar imagem anterior. Guardar rollback pronto após sucesso.

Entregar resultado estruturado ao owner/AtlasClub, com evidências sanitizadas (documentação operacional privada se contiver informação de infraestrutura não pública):
- Status: `DEPLOYED_WEB_VALIDATED`, `ROLLED_BACK`, `BLOCKED` ou `DEPLOYED_WITH_EXPLICIT_PENDING_VALIDATIONS` (último somente com aceite explícito do owner e sem falhas de segurança/regressões).
- Timestamp, URL, sha de código, image ID/revision, serviço/projeto, data/estado de backup, evidência de rollback.
- Matriz de testes PASS/FAIL/BLOCKED/N/A com motivo; screenshots desktop/mobile e casos de fallback, sem PII.
- Status separado de captação, download, indexação e Premium; nunca anunciar funções pendentes como concluídas.
- Lista de incidentes, logs sanitizados, follow-up técnico e responsável.

## 7. Operação pós-deploy (handoff, não ativar automação nesta missão)

Confirmar que estão disponíveis e acessíveis aos operadores:
- [Manual dos agentes](AGENTS_OPERATIONS.md): workflow editorial, papéis, moderação, membros, rotinas e auditoria.
- [API playbook](AGENT_API_PLAYBOOK.md): endpoints nativos, guardrails, teste de permissões, orientação Hermes.
- [Schema](agent-content-submission.schema.json) e [exemplo](agent-content-submission.example.json): contrato de fila, NÃO payload REST direto.
- [Membership e conteúdo](MEMBERSHIP_AND_CONTENT.md): backlog e gates de segurança de Free, Premium, links canónicos e indexação.
- [Release V3.3](PRODUCTION_RELEASE_V3_3.md): scope, prova de build, configuração e rollout.

Depois do rollout web validado, apresentar plano de ativação de agentes em fases: read-only/curadoria privada → teste de rascunho com identidade de menor privilégio → publicação supervisionada com gate de aprovação. Não entregar tokens de escrita ao LLM, não executar seed, não criar privilégios, não armazenar dados dos membros em GitHub nem iniciar cobrança nesta missão.
