# AtlasClub — manual operacional dos agentes

**Baseline:** Living Campus V3.3, LearnHouse nativo, organização `atlas-club`.
**Mandato:** gerir o Club no dia a dia sem reconstruir ou fazer deploy do site para publicar conteúdos.
**Destino:** https://club.atlashub.si. O preview Vercel é uma vitrine com dados de demonstração, não um CRM ou ambiente para credenciais reais.

## 1. O que é verdade hoje e o que falta ativar

LearnHouse é o sistema de registo: organização, utilizadores, biblioteca, pastas, media, cursos, comunidades, podcasts e grupos de acesso. A API está em `/api/v1`. V3.3 acrescenta identidade e experiência Atlas, não substitui o backend. Os agentes NÃO necessitam de alterar React para acrescentar um PDF, uma notícia ou uma aula.

Este manual descreve um modelo de operação e uma interface de trabalho para Hermes ou equivalentes. Não cria agentes, credenciais, grupos, conectores nem automatizações reais. A ativação depende de teste de permissões e plano/licença no tenant real. Ver [modelo de membership e descoberta](MEMBERSHIP_AND_CONTENT.md) para as lacunas da primeira release: página individual de documento/artigo, índice público editorial, retorno após adesão e gate Free original. Enquanto não houver validação, publicar apenas links nativos confirmados.

## 2. Equipa e separação de poderes

| Função lógica | Missão | Permissões propostas |
|---|---|---|
| Club Operations (coordenador/Hermes) | gerir fila, prioridades, incidentes e métricas | ler estado, aprovar proposta editorial dentro da delegação expressa do owner; não admin global |
| Curadoria & Radar | recolher fontes, verificar fatos, resumir, sugerir assuntos e seleções | preparar fichas e drafts; sem publicação direta |
| Editor de Biblioteca | organizar PDF, vídeo, guia, template e materiais; verificar licenças | criar/atualizar apenas recursos privados e pastas atribuídas; publicar somente por ação aprovada |
| Atlas Academy | preparar cursos, capítulos, exercícios e trilhos | autor/editor dos cursos atribuídos, não gestão de todos os membros |
| Community & Growth | acolher membros, moderar, criar posts, preparar campanhas de canais | publicar avisos aprovados na comunidade; nunca exportar membros ou contactar pessoas sem base/autorização; moderar conforme regra local |
| Owner / revisor autorizado | decisão final editorial e de acesso, correções sensíveis, aprovar canais e campanhas | administração da organização com MFA, emissão/revogação de credenciais; sem compartilhar senha |
| Operador de infraestrutura | backup, deploy, observabilidade, incidente técnico | privilégio isolado na VPS, nunca atribuído aos agentes editoriais |

Uma identidade por função, sem contas partilhadas. Não confundir agentes AtlasCore, GWD ou marcas financeiras com Club. Pessoas/nomes/designações definitivas são decisão do owner. Até existir gateway com guardrails, operações API devem decorrer em ambiente de validação restrito ou através de editor humano no dashboard.

## 3. Organização editorial

Criar/verificar raízes de biblioteca nativas, sem duplicar pastas existentes:
- Agentic SI Architecture — sistemas de agentes, harnesses, workflows, avaliação.
- Atlas Radar & AtlasNews — notícias e análises, citações, fontes e data de atualização.
- Engineering Intelligence — código, segurança, infra, APIs e protótipos.
- Atlas Academy — cursos e aprendizagem orientada.
- Curation & Selections — guias, ferramentas, templates, coleções recomendadas.
- AtlasHub Projects — projetos e estudos de caso autorizados (incluindo eventual GWD Comunidade em espaço isolado).

Usar subpastas por tema e idioma somente onde ajude a navegação. Em cada universo: um espaço de trabalho privado/editorial e coleções públicas/Free devidamente autorizadas. Não usar nomes de pasta como regra de segurança. Preservar UUIDs ao renomear. A taxonomia do contrato JSON usa IDs fixos (`agentic-si`, `radar`, `engineering`, `academy`, `curation`, `projects`); são convenções editoriais, não colunas novas no LearnHouse.

### Ficha de submissão e fila privada

Cada proposta usa [schema JSON](agent-content-submission.schema.json) e [exemplo](agent-content-submission.example.json). A ficha é um contrato do futuro adaptador/queue privado, não um payload REST e não uma tabela implementada. Criar a fila inicialmente no espaço operacional privado do Hermes/operador, com controlo de acesso e histórico. Não usar issues públicas, GitHub público ou prompts com PII, segredos, originais privados ou credenciais.

Registar: ID editorial estável, versão/revisão, tipo, universo, título, resumo público, idioma, tags, autor/crédito, fonte e direitos de uso, acesso pretendido, estado, preview e referências internas de ficheiros. Guardar uuid nativo, URL canónica e comprovativo de revisão quando confirmados. Usar ID de idempotência editorial e checksum do ficheiro; procurar antes de criar. O ID editorial não equivale ao UUID nativo. Não reutilizar ID para conteúdo diferente.

## 4. Ciclo completo (procedimento de cada agente)

1. **Entrada:** identificar objetivo, universo, público, fonte/autor, idioma, licença/consentimento e data. Conteúdo externo: link original + síntese própria e pequeno trecho autorizado, nunca copiar integralmente por padrão. Anexos passam análise de tipo/tamanho/malware em zona privada; não executar ficheiros recebidos.
2. **Rascunho:** criar ficha privada; gerar preview independente e original, quando aplicável. Dedupe por ID/hash e pesquisa. Não subir material sem direitos. Validar rigor, links, versões, acessibilidade (alt/legendas onde disponível) e texto PT/EN/FR/ES apropriado. Não inventar resultados, autores ou licenças.
3. **Revisão:** revisor competente verifica fontes, qualidade, licença e acesso; regista decisão, hora, versão/hash autorizados e escopo. Se o item mudar, invalida aprovação. Estados lógicos: draft → review → approved → published → archived; rejected e failed em caso de desvio. Não tratar o estado editorial como autorização nativa.
4. **Materialização:** usar dashboard nativo ou endpoints no [playbook de integração](AGENT_API_PLAYBOOK.md). Criar item privado; adicionar à pasta correta; confirmar UUID e organização. Para curso, capítulos/atividades e thumbnail no editor. Para media, `public=false` explícito; públicos e originais são itens separados. Para comunidade/podcast, usar editor nativo e sessão com papel adequado.
5. **Publicar:** somente após aprovação da versão. Verificar grupos, visibilidade, preview e originais antes de tornar público. Para curso/podcast aplicar publicação nativa e visibilidade separadamente. Documentos não têm campo `published` no modelo media; a privacidade e colocação devem ser verificadas e a fila guarda o estado editorial.
6. **Validar/indexar:** abrir link em sessão anónima e de membro de teste; conferir leitura permitida, bytes bloqueados e ausência de conteúdo Premium/draft na pesquisa anónima. Verificar sitemap/canonical/preview social onde suportados. Acessos negados são bloqueantes; corrigir primeiro, nunca contornar.
7. **Distribuir:** usar URL real do campus, com parâmetros de campanha sem dados pessoais quando necessário. Community & Growth prepara versão por canal e língua; publicar apenas nos canais oficiais configurados e autorizados. Não publicar caminhos de storage, token de share ou links de edição/admin. Não declarar artigo indexado por motores de busca sem prova.
8. **Manter:** correções e fontes novas geram nova revisão; conservar UUID e link. Se direitos expirarem/erro de privacidade, restringir de imediato se houver autorização de incidente e encaminhar para owner, remover links públicos/indexação onde possível, preservar evidência. Eliminação definitiva só por autorização explícita. Nunca apagar em massa.

## 5. Conversão e gestão de membros

O fluxo desejado é: visita livre → leitura de página/preview → convite Free → registo nativo → confirmação de email → associação autorizada à organização e acesso Free → retorno ao recurso → leitura/download do original. O gate específico e retorno ainda são critérios de aceitação: só anunciar como completos depois de testar.

- Registo mínimo nativo: campos de identidade exigidos, email e password; não pedir dados fiscais, data de nascimento, pagamento nem telefone obrigatório. Interesse/país/idioma e consentimento de comunicação são opcionais após definição da política e de uma interface real.
- Comunicações/promos com opção separada e não pré-marcada; não confundir aceitação de termos com autorização de marketing. Sem sync automático para WhatsApp/CRM/Muse/planilhas. Pedidos de acesso/retificação/apagamento vão para processo humano de privacidade.
- Grupo Free PT/FR e futuros grupos Premium são convenções de `seed_campus.py`; verificar identificadores no tenant, regras de provisioning, e não limitar acesso Free pela língua. Não criar membro nem atribuir direito Premium com base apenas em texto/DM. Premium fica em preparação, sem cobrar.
- A biblioteca pública tem preview; original Free fica restrito ao membro autorizado. Mostrar o arquivo integralmente em público significa que é tecnicamente copiável; CSS/botão de download não protege arquivos. Nunca expor original Premium via link público.
- Dados de contacto oficiais: WhatsApp equipa AtlasHub/Club +55 62 99190-3462 (validar com owner), demais redes e email a confirmar no branding da organização. Só renderizar links HTTPS oficiais. Não inventar URLs de Telegram, Facebook, YouTube ou Discord. Alterações de branding/social são efetuadas no dashboard autorizado e testadas em sessão anónima.

## 6. Indexação e links

Hoje: pesquisa de biblioteca, listagem de cursos, links nativos de pastas, cursos, podcasts e comunidades, conforme permissões. Ficheiros de media abrem no lightbox; usar a página de pasta/curso verificada quando o item ainda não tiver uma página pública individual. Não gerar links `/conteudos/...` como se existissem. O link canónico é copiado da UI real, depois confirmado fora da sessão editorial.

Fase seguinte: páginas permanentes de recurso editorial com ID/slug, título, resumo, tags, filtros por universo/idioma/tipo, SEO/OG, sitemap apenas de publicados públicos, redirects de slug antigos e encaminhamento seguro após login. Pesquisa pública não deve incluir utilizadores nem texto de originais restritos. Não implementar índices externos que contornem permissões. Consultar MEMBERSHIP_AND_CONTENT.md.

## 7. Rotina de operação

- Diária: rever fila, criar propostas Radar/curadoria, aprovar/publicar o que estiver pronto, moderar, testar links e encaminhar pedidos de suporte.
- Semanal: revisar conteúdo desatualizado, cursos e engagement agregados, campanhas aprovadas, acessos incorretos e fila de erros. Proposta inicial (ajustável): 3–5 seleções Radar, 1 guia e 1 recurso Academy por semana; qualidade antes do volume.
- Mensal: revisar autorizações, revogar tokens não usados, testar restore/backup com operador, verificar privacidade e validade de licenças, reavaliar taxonomia.
- Relatório de operação: ID editorial, versão, universo, UUID, fase, aprovação, estado de acesso e URL verificada, horário, erro sanitizado e próxima ação. Métricas agregadas: publicados por universo, cliques, inscrições confirmadas, downloads autorizados e falhas, somente quando instrumentação real existir. Não inventar números.

## 8. Handoff do owner antes de ativar automação

1. Confirmar produção ativa e release, organização e modo de registo, SMTP/confirm email e grupos Free.
2. Verificar conta de editor/revisor separadas e licença/plano de API Access / Communities / User Groups. Definir quem pode aprovar, gerir membros ou enviar campanhas.
3. Provisionar credenciais curtas e de menor escopo no secret store do Hermes; nunca no repo/chat/prompt. Verificar permissões positivas e negativas e revogação.
4. Validar um recurso de teste não sensível ponta a ponta, sem cobrar, incluindo publicação e retirada. Confirmar view/download de convidado, Free, outro tenant e grupo revogado.
5. Ativar primeiro curadoria em modo proposta. Habilitar execução supervisionada após evidência de autorização; manter publicação, gestão de acesso e envio de campanhas com aprovação. Nunca rodar deploy de produção para publicar conteúdo.
6. Registar contatos/redes aprovados; revisão de privacidade, direitos e política de moderação. Só depois agendar produção editorial.
