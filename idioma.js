// Botao Portugues / Ingles de todas as telas. Traduz so o que aparece na tela: nada gravado no banco muda.
// Uma linha por texto: portugues¦ingles. Com = na frente, so vale quando o texto inteiro for igual.
// O que o tecnico digitou (descricoes, nomes) fica como foi escrito. Partes com data-en nascem em ingles (One-Page).
(function(){
'use strict'
const PT_EN=`
Buscar loja ou técnico¦Search store or technician
Sephora | Portal do Cliente¦Sephora | Client Portal
Portal do Cliente¦Client Portal
Acompanhamento Executivo de Cobertura Técnica¦Executive Tracking of Technical Coverage
ACESSO RESTRITO¦RESTRICTED ACCESS
Portal Executivo · Somente Leitura¦Executive Portal · Read-only
=Data¦Date
⬇ Exportar CSV¦⬇ Export CSV
🖨 Relatório Executivo / PDF¦🖨 Executive Report / PDF
Portal do Cliente Sephora · Visualização executiva sanitizada · Horário UTC−3.¦Sephora Client Portal · Sanitized executive view · Time zone UTC−3.
Fechar¦Close
Atraso · sem check-in¦Late · no check-in
Sair¦Sign out
Lista de lojas indisponível¦Store list unavailable
Cobertura das Lojas¦Store Coverage
Chamados nas Lojas¦Store Tickets
Histórico de técnicos¦Technician history
Resolvido em loja¦Resolved in store
Total de Chamados¦Total Tickets
Resolvidos em Loja¦Resolved in Store
Em Atendimento SD¦With Service Desk
Atendimentos¦Support cases
atendimento¦support case
Hora¦Time
=Loja¦Store
Loja¦Store
Lojas¦Stores
Categoria¦Category
Resumo do Atendimento¦Service Summary
Situação¦Status
Resolvido¦Resolved
Em tratamento¦In progress
Nenhum atendimento neste filtro.¦No support cases for this filter.
Lojas Monitoradas¦Monitored Stores
Presença Confirmada¦Attendance Confirmed
Atenção / Atraso¦Attention / Late
Chamados Atendidos¦Tickets Handled
Turnos Concluídos¦Completed Shifts
Técnico¦Technician
Técnicos¦Technicians
técnico(s)¦technician(s)
Presença Validada¦Attendance Validated
Presença¦Attendance
Chamados¦Tickets
Chamado¦Ticket
chamado(s)¦ticket(s)
✓ Entrada confirmada¦✓ Check-in confirmed
Resumo ›¦Summary ›
Nenhuma loja nesta data.¦No stores on this date.
Quem fez check-in em cada dia¦Who checked in each day
=Dia¦Day
Histórico de técnicos por loja¦Technician history by store
Trocas no período¦Replacements in the period
Lojas com troca¦Stores with a replacement
Trocas¦Replacements
troca¦replacement
=Saiu¦Out
=Entrou¦In
Motivo¦Reason
Linha do tempo¦Timeline
Nenhuma troca encontrada.¦No replacements found.
Nenhuma troca registrada.¦No replacements recorded.
Atendimentos na loja¦Support cases in the store
Relatório de fechamento¦Closing report
Pendências¦Pending items
SEPHORA · RELATÓRIO EXECUTIVO¦SEPHORA · EXECUTIVE REPORT
Cobertura Técnica Diária¦Daily Technical Coverage
Data:¦Date:
Imprimir / Salvar PDF¦Print / Save PDF
Sessão encerrada.¦Session ended.
pré-visualização¦preview
Cliente Sephora¦Sephora Client
Coordenação¦Coordination
Registro duplicado.¦Duplicate record.
Acesso limitado à Coordenação.¦Access limited to Coordination.
Falha na conexão¦Connection failed
Abertura de Loja¦Store Opening
Visualização somente leitura.¦Read-only view.
Carga incompleta. Recarregue a página.¦Incomplete load. Reload the page.
Cada pessoa tem link, senha e autenticador próprios, válidos por 7 dias. Gerar de novo para o mesmo e-mail troca só o acesso dele.¦Each person has their own link, password and authenticator, valid for 7 days. Generating again for the same e-mail replaces only that person's access.
Acessos ativos:¦Active accesses:
Gerar link protegido do Cliente¦Generate protected Client link
Ex.: nome.sobrenome@sephora.com¦E.g.: first.last@sephora.com
Usuário ou e-mail autorizado¦Authorized user or e-mail
Senha de acesso (mín. 8 caracteres)¦Access password (min. 8 characters)
Gerar outra senha¦Generate another password
Gerar link com login¦Generate link with login
Informe um usuário ou e-mail com pelo menos 3 caracteres.¦Enter a user or e-mail with at least 3 characters.
A senha precisa ter pelo menos 8 caracteres.¦The password must have at least 8 characters.
Usuário¦User
Senha¦Password
Validade:¦Valid until:
Link protegido criado¦Protected link created
✓ Compartilhe o link e as credenciais apenas com o público autorizado.¦✓ Share the link and credentials only with authorized people.
Link de leitura¦Read-only link
Senha (exibida somente agora)¦Password (shown only now)
Copiar acesso completo¦Copy full access
Copiar apenas o link¦Copy link only
Cadastrar outro¦Add another
Acesso completo copiado.¦Full access copied.
Não foi possível copiar automaticamente. Selecione os campos acima.¦Could not copy automatically. Select the fields above.
Link copiado.¦Link copied.
Não foi possível copiar automaticamente. Selecione o campo do link.¦Could not copy automatically. Select the link field.
Link do cliente atualizado¦Client link updated
Cliente ·¦Client ·
=Cliente¦Client
Autenticador (MFA)¦Authenticator (MFA)
Portal do Cliente:¦Client Portal:
código exigido no login¦code required at sign-in
desligado, entra só com senha¦off, password only
Desligar para todos¦Turn off for everyone
=Ligar¦Turn on
cadastrado¦registered
aguardando o primeiro código¦waiting for the first code
Redefinir¦Reset
Ninguém cadastrou o autenticador ainda.¦No one has set up the authenticator yet.
Desligar o código do Portal do Cliente?¦Turn off the Client Portal code?
Voltar a exigir o código?¦Require the code again?
Redefinir o autenticador de¦Reset the authenticator for
? No próximo login será feito um novo cadastro.¦? A new setup will be done at the next sign-in.
Arquivo inválido. Envie o .xlsx exportado do Sensr.¦Invalid file. Upload the .xlsx exported from Sensr.
Planilha sem as colunas:¦Spreadsheet missing columns:
=Assunto¦Subject
=Empresa¦Company
Grupo técnico¦Technical group
=Tipo¦Type
Incidente¦Incident
Requisição¦Request
Lendo a planilha do Sensr…¦Reading the Sensr spreadsheet…
Nenhum chamado da Sephora na planilha.¦No Sephora tickets in the spreadsheet.
Sensr importado:¦Sensr imported:
do próprio portal ignorados) · total no banco¦from the portal itself ignored) · total in the database
Sensr não importado.¦Sensr not imported.
Primeiro acesso com autenticador¦First access with authenticator
1. Instale o Okta Verify, o Microsoft Authenticator ou o Google Authenticator. No Okta Verify, toque em +, escolha Other (Outro) e digite a chave.¦1. Install Okta Verify, Microsoft Authenticator or Google Authenticator. In Okta Verify, tap +, choose Other and type the key.
2. Toque no link abaixo (no celular) ou adicione uma conta digitando a chave.¦2. Tap the link below (on your phone) or add an account by typing the key.
3. Digite o código de 6 números que o aplicativo mostrar.¦3. Enter the 6-digit code shown in the app.
Abrir no aplicativo autenticador¦Open in the authenticator app
Chave:¦Key:
6 números¦6 digits
Código do autenticador¦Authenticator code
Acesso restrito · Portal do Cliente¦Restricted access · Client Portal
Digite a senha do link¦Enter the link password
SEPHORA · PORTAL DO CLIENTE¦SEPHORA · CLIENT PORTAL
Acesso ao link de leitura¦Read-only link access
Senha do link¦Link password
Entrar no portal¦Enter the portal
Credenciais individuais emitidas pela Coordenação Allied IT com validade de 7 dias.¦Individual credentials issued by Allied IT Coordination, valid for 7 days.
Link identificado. Informe o usuário e a senha enviados pela Coordenação.¦Link recognized. Enter the user and password sent by Coordination.
Cole o link recebido e informe seu usuário e senha.¦Paste the link you received and enter your user and password.
Cole o link enviado pela Coordenação¦Paste the link sent by Coordination
Link ou código de leitura¦Read-only link or code
Confira o link ou código enviado pela Coordenação.¦Check the link or code sent by Coordination.
Não foi possível validar o acesso.¦Could not validate access.
Somente leitura · Sessão autenticada¦Read-only · Signed in
Somente leitura¦Read-only
Acesso do Técnico · Loja¦Technician Access · Store
Digite sua senha¦Enter your password
Área do Técnico¦Technician Area
Primeiro nome + ponto + código da loja¦First name + dot + store code
=Entrar¦Sign in
Projeto Sephora - Operação Natal 2026 em parceria com a¦Sephora Project - Christmas Operation 2026 in partnership with
Responsável pela gestão do painel¦Responsible for managing the panel
Não foi possível entrar.¦Could not sign in.
Conectado ·¦Connected ·
Conectando…¦Connecting…
Conectando ao Supabase…¦Connecting to Supabase…
Entre na Coordenação antes de abrir a visualização.¦Sign in to Coordination before opening the preview.
Voltar ao Portal do Cliente¦Back to Client Portal
Visualização da Coordenação · nada é gravado¦Coordination preview · nothing is saved
Técnico Teste¦Test Technician
Sessão expirada. Entre novamente.¦Session expired. Sign in again.
Sessão expirada ou link revogado.¦Session expired or link revoked.
Ponto de validação · Loja¦Validation point · Store
Voltar à Coordenação¦Back to Coordination
👁 Visualizações¦👁 Previews
📊 Consumo¦📊 Usage
Importar Sensr¦Import Sensr
=Autenticador¦Authenticator
Gerar link do cliente¦Generate client link
Revogar link¦Revoke link
Invalidar TODOS os acessos do cliente e encerrar as sessões ativas?¦Invalidate ALL client accesses and end active sessions?
Link revogado¦Link revoked
Supabase conectado¦Supabase connected
Tentar novamente¦Try again
Acesso da Coordenação · Supabase¦Coordination Access · Supabase
Gestão de atendimentos¦Service management
E-mail corporativo¦Corporate e-mail
Primeiro acesso · cadastrar senha¦First access · create password
Use seu endereço autorizado. No primeiro acesso, confirme o e-mail e volte a esta página.¦Use your authorized address. On first access, confirm the e-mail and return to this page.
Confira seu e-mail de confirmação antes de entrar.¦Check your confirmation e-mail before signing in.
Visualização: nada é gravado¦Preview: nothing is saved
Salvando…¦Saving…
Salvo · conectado como¦Saved · signed in as
Salvo no Supabase¦Saved to Supabase
Não salvo.¦Not saved.
Falha ao salvar.¦Failed to save.
Recarregue antes de continuar.¦Reload before continuing.
Sessão do técnico não encontrada. Entre novamente.¦Technician session not found. Sign in again.
QR não salvo.¦QR not saved.
Buscar loja, técnico ou registro¦Search store, technician or record
Sephora | Coordenação Allied IT¦Sephora | Allied IT Coordination
Coordenação Allied IT¦Allied IT Coordination
Governança, Auditoria e Gestão de Técnicos¦Governance, Audit and Technician Management
ACESSO Supabase RESTRITO¦RESTRICTED Supabase ACCESS
Governança · Sessão Autenticada Supabase¦Governance · Supabase Authenticated Session
🎲 Sortear checkpoint¦🎲 Random checkpoint
⚡ Checkpoint em todos¦⚡ Checkpoint for all
🖨 Fechamento¦🖨 Closing
📄 RATs do dia¦📄 Service reports of the day
＋ Novo técnico¦＋ New technician
Coordenação Allied IT · Governança & Auditoria · Horário UTC−3.¦Allied IT Coordination · Governance & Audit · Time zone UTC−3.
Operação ao vivo¦Live operation
Lista de presença¦Attendance list
Alertas¦Alerts
Chamados das lojas¦Store tickets
Pontos de validação¦Validation points
Falha ao abrir a base local.¦Failed to open the local database.
Editar técnico¦Edit technician
Novo técnico¦New technician
Nome completo¦Full name
Nome e sobrenome¦First and last name
RG (opcional)¦RG (optional)
Se houver¦If any
Telefone com DDD¦Phone with area code
Loja de vínculo¦Assigned store
Selecione a loja¦Select the store
Dados pessoais: use somente para a operação.¦Personal data: use only for the operation.
Salvar técnico¦Save technician
Informe nome completo e loja.¦Enter full name and store.
Informe os 11 dígitos do CPF.¦Enter the 11 digits of the CPF.
Informe telefone com DDD.¦Enter the phone with area code.
Este CPF já está cadastrado.¦This CPF is already registered.
Já existe outro técnico nesta loja com o login¦There is already another technician in this store with the login
Selecione uma loja da lista.¦Select a store from the list.
Cadastro do técnico¦Technician record
SEPHORA · PONTO DE VALIDAÇÃO TÉCNICA¦SEPHORA · TECHNICAL VALIDATION POINT
VERIFICADOR:¦VERIFIER:
Fixar no ponto de validação técnica da loja. Rotacionar o segredo invalida imediatamente placas e fotos antigas.¦Post at the store's technical validation point. Rotating the secret immediately invalidates old signs and photos.
Imprimir ponto de validação¦Print validation point
Rotacionar segredo¦Rotate secret
SEPHORA · COORDENAÇÃO ALLIED IT¦SEPHORA · ALLIED IT COORDINATION
Fechamento Executivo Diário¦Daily Executive Closing
Plantões / Presença¦Shifts / Attendance
Horas Líquidas¦Net Hours
Checkpoints QR¦QR Checkpoints
Falhas CP¦CP Failures
Chamados / Exceções¦Tickets / Exceptions
Loja / OS¦Store / Work order
Entrada / Saída¦Check-in / Check-out
Duração¦Duration
⬇ Baixar CSV¦⬇ Download CSV
Exportado¦Exported
O técnico ainda não realizou check-in.¦The technician has not checked in yet.
Já existe um checkpoint aguardando leitura.¦There is already a checkpoint waiting to be scanned.
Checkpoint enviado pela Coordenação ·¦Checkpoint sent by Coordination ·
Checkpoint QR solicitado pela Coordenação às¦QR checkpoint requested by Coordination at
Checkpoint randômico enviado para¦Random checkpoint sent to
Nenhum técnico em loja elegível no momento.¦No eligible technician in store right now.
Checkpoint randômico sorteado e enviado para¦Random checkpoint drawn and sent to
Checkpoint enviado para¦Checkpoint sent to
técnico(s) em loja.¦technician(s) in store.
Nenhum técnico elegível agora.¦No eligible technician right now.
Editar¦Edit
Equipamento / Caixa¦Equipment / Register
Descrição do atendimento¦Service description
Apoio Service Desk¦Service Desk support
Salvar alterações¦Save changes
Descreva o chamado atendido.¦Describe the ticket handled.
editado pela Coordenação ·¦edited by Coordination ·
Excluir o chamado¦Delete ticket
Se já foi enviado ao Sensr, o número aberto lá não é cancelado.¦If already sent to Sensr, the number opened there is not cancelled.
excluído pela Coordenação ·¦deleted by Coordination ·
Informe a data e a hora de saída.¦Enter the check-out date and time.
A saída precisa ser depois da entrada.¦Check-out must be after check-in.
A saída não pode ser no futuro.¦Check-out cannot be in the future.
Encerrar o expediente de¦End the shift of
com saída em¦with check-out at
Expediente encerrado pela Coordenação · saída¦Shift ended by Coordination · check-out
· registrado às¦· recorded at
GPS no check-in:¦GPS at check-in:
Ver mapa ↗¦View map ↗
⚡ Enviar checkpoint QR agora¦⚡ Send QR checkpoint now
Substituições:¦Replacements:
Alertas QR bloqueados¦Blocked QR alerts
Chamados na loja¦Tickets in the store
Saída (data e hora)¦Check-out (date and time)
Encerrar expediente¦End shift
📄 Gerar RAT¦📄 Generate service report
Gerar RAT¦Generate service report
Histórico¦History
Não comparecimento (falta)¦No-show (absence)
Atraso superior à tolerância¦Delay beyond tolerance
Remanejamento operacional¦Operational reassignment
Saída antecipada / emergência¦Early departure / emergency
Cobertura de folga¦Day-off coverage
Informada pela Coordenação¦Reported by Coordination
Detectada no check-in¦Detected at check-in
Botão Substituir¦Replace button
Troca de técnico:¦Technician replacement:
· motivo:¦· reason:
Informar motivo¦Enter reason
=Origem¦Source
Motivo da troca em¦Reason for the replacement on
Inativo¦Inactive
Provisório¦Temporary
Bloqueado¦Locked
Desbloquear¦Unlock
e voltar para a senha padrão?¦and go back to the default password?
Acesso de¦Access for
desbloqueado. Ele entra com a senha padrão.¦unlocked. They sign in with the default password.
Não foi possível desbloquear.¦Could not unlock.
=Ativo¦Active
=Automático¦Automatic
Entrou no lugar de¦Replaced
Saiu · entrou¦Out · in
não informado¦not informed
Não informada¦Not informed
Nenhum check-in.¦No check-ins.
=Energia¦Power
Impressora Térmica¦Thermal Printer
Impressora¦Printer
Pinpad / pagamento¦Pinpad / payment
PDV / caixa¦POS / register
Rede / internet¦Network / internet
Leitor / coletor¦Scanner / collector
Computador / periféricos¦Computer / peripherals
Em dia¦Up to date
Só mensagens¦Messages only
Não registra no portal¦Does not log in the portal
Registra só parte¦Logs only part
[foto, vídeo ou áudio: conteúdo não lido]¦[photo, video or audio: content not read]
Comparativo de solicitações¦Request comparison
Para atualizar, no grupo do WhatsApp use¦To update, in the WhatsApp group use
Exportar conversa → Sem mídia¦Export chat → Without media
e escolha o arquivo .txt. As mensagens dos técnicos ficam guardadas no histórico do portal, visível só para a gestão.¦and choose the .txt file. Technicians' messages are kept in the portal history, visible only to management.
Conversa (.txt)¦Chat (.txt)
=De¦From
=Até¦To
Carregando o histórico…¦Loading history…
Não reconheci mensagens neste arquivo. Use a conversa exportada em .txt.¦No messages recognized in this file. Use the chat exported as .txt.
Nenhuma mensagem de técnico cadastrado no período escolhido.¦No messages from registered technicians in the chosen period.
Salvo no histórico. Conversa lida até¦Saved to history. Chat read up to
Mostrando o arquivo, mas NÃO foi salvo no histórico.¦Showing the file, but it was NOT saved to history.
Não foi possível ler o histórico.¦Could not read the history.
Nada no histórico para este período.¦Nothing in the history for this period.
Mensagens de técnicos:¦Technician messages:
· solicitações identificadas:¦· requests identified:
· chamados no portal:¦· tickets in the portal:
· solicitações sem chamado:¦· requests without a ticket:
Técnico / Loja¦Technician / Store
Mensagens no grupo¦Messages in the group
Solicitações¦Requests
Chamados no portal¦Tickets in the portal
Sem chamado¦No ticket
Ver mensagens do dia¦View messages of the day
=Registrado¦Logged
As solicitações são identificadas por palavras-chave: abra as mensagens do dia para conferir antes de cobrar o técnico.¦Requests are identified by keywords: open the messages of the day to check before following up with the technician.
=Mensagem¦Message
=Classificação¦Classification
Não foi possível carregar o gerador de PDF.¦Could not load the PDF generator.
Nenhum atendimento com check-out para gerar a RAT.¦No checked-out visits to generate the service report.
Exportar todas as RATs¦Export all service reports
Preparando…¦Preparing…
Deixe esta janela aberta até o arquivo ser baixado. Fechar cancela. As RATs contêm CPF: guarde o arquivo em local restrito.¦Keep this window open until the file is downloaded. Closing cancels. The service reports contain CPF numbers: keep the file in a restricted place.
Gerando¦Generating
Gerando…¦Generating…
Exportar PDF¦Export PDF
Exportar imagem¦Export image
Não foi possível gerar o arquivo. Tente de novo.¦Could not generate the file. Try again.
RATs, uma pasta por dia.¦service reports, one folder per day.
Ficaram de fora¦Left out:
plantões sem check-out.¦shifts without check-out.
Não foi possível exportar:¦Could not export:
Atestado médico¦Medical certificate
Problema de transporte¦Transportation problem
Troca de técnico¦Technician replacement
Sem acesso ao portal¦No access to the portal
Esteve na loja sem fazer check-in¦Was in the store without checking in
Não compareceu sem aviso¦No-show without notice
Loja sem atendimento no dia¦Store without service on the day
=Outro¦Other
Sem check-in¦No check-in
Sem cadastro no portal¦Not registered in the portal
Sem justificativa¦No justification
Justificar falta¦Justify absence
=Justificar¦Justify
=Selecione¦Select
Justificativa (opcional)¦Justification (optional)
Justificativa¦Justification
Não foi possível ler as justificativas:¦Could not read the justifications:
=Salvar¦Save
Remover justificativa¦Remove justification
Não foi possível salvar:¦Could not save:
Faltas na operação¦Absences in the operation
Lojas com técnico cadastrado e sem check-in no dia, desde¦Stores with a registered technician and no check-in on the day, since
· Sem justificativa:¦· No justification:
Técnico esperado¦Expected technician
Nenhuma falta no período.¦No absences in the period.
Sephora (Cliente)¦Sephora (Client)
Visualização dos acessos¦Access previews
Somente leitura: nada do que for feito aqui é gravado.¦Read-only: nothing done here is saved.
A tela do técnico aparece como a de um técnico de teste, sem plantão.¦The technician screen appears as a test technician, with no shift.
Visualização:¦Preview:
Sem leitura¦No reading
⚠ Atenção ·¦⚠ Attention ·
Consumo do Supabase¦Supabase usage
Carregando…¦Loading…
Não foi possível carregar:¦Could not load:
Folga até 24/12:¦Allowance until 24/12:
GB, cerca de¦GB, about
MB por dia.¦MB per day.
Plano gratuito · ciclo de 18/12 a 18/01¦Free plan · cycle 18/12 to 18/01
· última leitura em¦· last reading on
Tráfego de saída acumulado (GB)¦Cumulative outbound traffic (GB)
Tráfego de saída (GB)¦Outbound traffic (GB)
Tráfego de saída¦Outbound traffic
Consultas de log (GB)¦Log queries (GB)
Consultas de log¦Log queries
Armazenamento de arquivos¦File storage
Armazenamento (GB)¦Storage (GB)
Banco de dados¦Database
Medido agora.¦Measured now.
Ver tabela¦View table
=Leitura¦Reading
Tráfego (GB)¦Traffic (GB)
Arquivos (GB)¦Files (GB)
Nenhuma leitura.¦No readings.
Registrar leitura¦Record reading
O portal não recebe o tráfego automaticamente. Copie os números da¦The portal does not receive traffic data automatically. Copy the numbers from the
página de uso do Supabase ↗¦Supabase usage page ↗
Salvar leitura¦Save reading
Lista de presença · Lojas com técnico¦Attendance list · Stores with a technician
✕ Faltando¦✕ Missing
Faltando¦Missing
OK · Encerrado¦OK · Ended
OK · Em loja¦OK · In store
Lojas c/ Técnico¦Stores w/ Technician
Em loja agora¦In store now
=Concluídos¦Completed
Concluído¦Completed
FALTANDO CHECK-IN¦MISSING CHECK-IN
=Nenhum¦None
· encerrado¦· ended
· atualizado às¦· updated at
📋 Copiar lista de presença¦📋 Copy attendance list
Técnico(s) escalado(s)¦Scheduled technician(s)
=Ações¦Actions
=Ação¦Action
/ prev.¦/ exp.
Gerenciar¦Manage
Sem telefone cadastrado¦No phone registered
Sem telefone¦No phone
Nenhuma loja encontrada neste filtro.¦No stores found for this filter.
Lista de presença copiada!¦Attendance list copied!
Copie a lista de presença:¦Copy the attendance list:
Técnicos (Acesso Restrito)¦Technicians (Restricted Access)
Cadastros¦Records
=Telefone¦Phone
Cadastre o primeiro técnico.¦Add the first technician.
Não foi possível ler ou gravar o status:¦Could not read or save the status:
Pontos de validação técnica (Gestão & Rotação)¦Technical validation points (Management & Rotation)
Pontos de validação técnica¦Technical validation points
=Verificador¦Verifier
Ponto de validação técnica ›¦Technical validation point ›
Ponto de validação técnica¦Technical validation point
Segredo QR rotacionado para¦QR secret rotated for
Total registrados¦Total logged
Aguardando Apoio SD¦Waiting for SD Support
ID / Hora¦ID / Time
=Descrição¦Description
Excluir¦Delete
Operação ao vivo (Coordenação)¦Live operation (Coordination)
Operação em¦Operation on
(Coordenação)¦(Coordination)
Lojas na Operação¦Stores in Operation
Técnicos em Loja¦Technicians in Store
Atrasos / Faltas¦Delays / Absences
Plantões¦Shifts
Plantão¦Shift
Faltas¦Absences
Falta¦Absence
Loja / Plantão¦Store / Shift
Entrada / Janela¦Check-in / Window
Voltar para o último dia¦Back to the last day
Voltar para hoje¦Back to today
⬇ Exportar todas as RATs¦⬇ Export all service reports
Sem plantão¦No shift
Nenhum plantão nesta data.¦No shifts on this date.
Acesso indisponível.¦Access unavailable.
Acesso indisponível¦Access unavailable
Aguardando check-in¦Waiting for check-in
Em deslocamento¦On the way
Em loja¦In store
Plantão em Loja¦In-store Shift
=Inauguração¦Grand opening
Acompanhamento técnico¦Technical follow-up
=Infraestrutura¦Infrastructure
=Redes¦Networks
PDV Mobile¦Mobile POS
PDV¦POS
Rede / Wi-Fi¦Network / Wi-Fi
Sistema / Acesso¦System / Access
Erro Cadastro do Produto¦Product Registration Error
Cadastro de produto¦Product registration
Dúvida de procedimento¦Procedure question
PDVs Fixos¦Fixed POS
PDVs Mobile¦Mobile POS
Plantão presencial na loja¦On-site shift in the store
Código QR inválido para a operação Sephora.¦Invalid QR code for the Sephora operation.
QR Code expirado ou rotacionado pela Coordenação. Solicite o Ponto de validação técnica atualizado.¦QR code expired or rotated by Coordination. Request the updated technical validation point.
Fraude bloqueada: este QR Code pertence à loja¦Fraud blocked: this QR code belongs to store
QR Code não pertence à loja¦QR code does not belong to store
Não compareceu¦No-show
Atrasado¦Late
Falha no checkpoint QR solicitado às¦Failed QR checkpoint requested at
Falha no checkpoint¦Checkpoint failed
Checkpoint enviado¦Checkpoint sent
Atraso entrada¦Late check-in
Falha checkpoint QR¦QR checkpoint failure
Alerta segurança QR/foto¦QR/photo security alert
Chamado pendente SD¦Ticket pending SD
Em aberto¦Open
=Crítico¦Critical
Técnico não realizou check-in · atraso de¦Technician did not check in · delay of
min (previsto¦min (expected
Atenção¦Attention
Check-in atrasado em¦Check-in late by
(sem leitura há¦(no scan for
=Segurança¦Security
Foto repetida detectada no chamado¦Repeated photo detected in ticket
=Suporte¦Support
Anexo adicionado¦Attachment added
Tipo a verificar¦Type to be checked
Check-in registrado em¦Check-in recorded on
Aguardando confirmação do Sensr¦Waiting for Sensr confirmation
Fechamento da visita¦Visit closing
Check-in de nova visita¦New visit check-in
Ocorrência técnica¦Technical occurrence
Status do chamado¦Ticket status
Filtros¦Filters
Indicadores principais¦Key indicators
Dashboard Natal 2026 Sephora¦Sephora Christmas 2026 Dashboard
Dashboard Natal 2026¦Christmas 2026 Dashboard
Suporte Técnico às Lojas¦Technical Support to Stores
=Período¦Period
Última atualização¦Last update
=Região¦Region
Procedência¦Validity
=Todos¦All
=Todas¦All
Só procedentes¦Valid only
Todos improcedentes¦All invalid
Escalonados p/ outros times¦Escalated to other teams
Erro operacional¦Operational error
Erro Operacional¦Operational Error
Encerrado sem atuação¦Closed without action
Encerramento sem atuação¦Closed without action
Limpar filtros¦Clear filters
Atualizar dados¦Refresh data
=Imagem¦Image
Chamados abertos no Portal de Natal¦Tickets opened in the Christmas Portal
solicitações registradas no portal · segue todos os filtros¦requests logged in the portal · follows all filters
Principais Acionamentos¦Top Requests
clique para filtrar¦click to filter
Top 5 Lojas com Mais Problemas¦Top 5 Stores with Most Problems
sem dúvidas de procedimento¦excluding procedure questions
Top 5 Lojas com Menos Problemas¦Top 5 Stores with Fewest Problems
entre as que acionaram¦among those that requested support
Volumetria por Dia¦Volume by Day
clique na barra para detalhar¦click a bar for details
Acionamentos por Horário¦Requests by Time of Day
hora do report¦time reported
Pico de Horário por Dia¦Peak Time by Day
bolinha no horário de pico · tamanho = volume · clique para detalhar¦dot at the peak time · size = volume · click for details
Chamados por Categoria¦Tickets by Category
Destaques do Período¦Highlights of the Period
Chamados abertos no Sensr¦Tickets opened in Sensr
somente tickets vinculados · sem rascunhos¦linked tickets only · no drafts
Carregando chamados do Sensr…¦Loading Sensr tickets…
Tela do cliente¦Customer display
Leitor Cod. Barras¦Barcode Scanner
Gaveta de dinheiro¦Cash drawer
=Telefonia¦Telephony
Nobreak¦UPS
Check-in do técnico¦Technician check-in
Em andamento¦In progress
sem registros antes¦no earlier records
vs. período anterior¦vs. previous period
Abertos no Portal¦Opened in the Portal
na fila SEPHORA - NATAL¦in SEPHORA - NATAL queue
somente no portal¦only in the portal
Resolvidos¦Resolved
Todos resolvidos¦All resolved
com chamado no Sensr¦with a ticket in Sensr
Lojas que Acionaram¦Stores that Requested Support
das lojas ativas¦of active stores
Lojas ativas no filtro atual¦Active stores in the current filter
Sem destino¦No destination
Escalonamentos¦Escalations
Lojas que Não Acionaram¦Stores that Did Not Request Support
Todas as lojas ativas acionaram¦All active stores requested support
Demais categorias¦Other categories
Nenhuma solicitação no filtro atual.¦No requests in the current filter.
Sem problema técnico¦No technical problem
Nenhuma loja com acionamento no filtro atual.¦No stores with requests in the current filter.
Principal:¦Main:
Nenhum incidente técnico no filtro atual.¦No technical incidents in the current filter.
Ver ranking completo¦View full ranking
lojas) →¦stores) →
Ranking de lojas · mais problemas técnicos¦Store ranking · most technical problems
Ranking de lojas · menos problemas técnicos¦Store ranking · fewest technical problems
Distribuição por categoria, total¦Distribution by category, total
Principal motivo¦Main reason
Maior volume¦Highest volume
Problema técnico mais recorrente¦Most recurring technical problem
citam PDV Mobile¦mention Mobile POS
no período anterior¦in the previous period
Pico em¦Peak on
no dia · média de¦on the day · average of
por dia (sem base anterior)¦per day (no previous baseline)
no dia¦on the day
sem base anterior para comparar¦no previous baseline to compare
Variação no volume¦Change in volume
Sem acionamentos no filtro atual.¦No requests in the current filter.
Acionamentos em¦Requests on
Acionamentos das¦Requests from
Acionamentos¦Requests
Pico¦Peak
antes das 12h¦before noon
a partir das 18h¦from 6 pm onward
Todos os chamados do portal no filtro¦All portal tickets in the filter
Portal · resolvidos¦Portal · resolved
abertos no portal de¦opened in the portal from
segue todos os filtros¦follows all filters
do total geral¦of the grand total
média de¦average of
com atendimento¦with support cases
com chamado¦with tickets
Nenhum chamado desta loja no período.¦No tickets for this store in the period.
clique numa loja para ver os detalhes¦click a store for details
=UF¦State
Fila NATAL¦NATAL queue
% do total¦% of total
do total¦of total
Em andam.¦In progress
Escalonados¦Escalated
=Escalonado¦Escalated
Incidentes¦Incidents
Requisições¦Service requests
Mostrar só as¦Show only the first
primeiras ↑¦↑
Mostrar todas as¦Show all
lojas →¦stores →
Sem loja¦No store
Fora das lojas¦Outside stores
no Sensr · ver detalhes →¦in Sensr · view details →
Fechamento no dia comprovado¦Confirmed same-day closing
Escalonados para outras equipes¦Escalated to other teams
Seguem em andamento¦Still in progress
segue em andamento¦still in progress
Eficácia do Atendimento · Com Técnico x Sem Técnico¦Support Effectiveness · With Technician x Without Technician
base: atendimentos que entraram no período · clique nas barras para ver¦base: support cases opened in the period · click the bars to view
a favor das lojas com técnico vinculado¦in favor of stores with an assigned technician
a favor das lojas sem técnico¦in favor of stores without a technician
Com técnico na loja, o problema é reportado na hora e resolvido junto com a Allied IT, sem esperar abertura e fila de chamado.¦With a technician in the store, the problem is reported immediately and solved together with Allied IT, without waiting for ticket opening and queues.
com técnico¦with technician
sem técnico¦without technician
por loja¦per store
Base: atendimentos que entraram de¦Base: support cases opened from
(abertos no portal + abertos no Sensr). Lojas com técnico =¦(opened in the portal + opened in Sensr). Stores with a technician =
lojas com técnico vinculado; sem técnico = lojas sem vínculo ativo. O portal não registra a data de resolução das solicitações. A comparação de fechamento no dia considera apenas datas comprovadas. p.p. = pontos percentuais.¦stores with an assigned technician; without = stores with no active assignment. The portal does not record the resolution date of requests. The same-day comparison considers confirmed dates only. p.p. = percentage points.
Overall por tipo de loja¦Overall by store type
Todas as Lojas¦All Stores
fora das lojas (demanda interna e escritório)¦outside stores (internal demand and Head Office)
Lojas com Técnico¦Stores with a Technician
Lojas sem Técnico¦Stores without a Technician
atendidos¦handled
Sensr · chamados resolvidos¦Sensr · resolved tickets
chamados resolvidos¦tickets resolved
abertos direto no Sensr¦opened directly in Sensr
: saldo positivo de¦: positive balance of
pendências anteriores à semana resolvidas.¦items pending from before the week resolved.
Com técnico · resolvidos no mesmo dia¦With technician · resolved on the same day
Lojas com técnico vinculado resolveram¦Stores with an assigned technician resolved
% no mesmo dia¦% on the same day
das lojas sem técnico¦stores without a technician
acima¦above
abaixo¦below
de resolução¦resolution rate
chamados no Sensr.¦tickets in Sensr.
chamados no Sensr¦tickets in Sensr
chamado no Sensr¦ticket in Sensr
acionaram o suporte;¦requested support;
lojas tiveram atendimento no período.¦stores had support cases in the period.
Sensr · seguem em andamento¦Sensr · still in progress
chamados abertos no Sensr seguem em andamento¦tickets opened in Sensr are still in progress
e outros status¦and other statuses
, concentrados em¦, concentrated in
é o principal motivo no portal¦is the main reason in the portal
no Sensr¦in Sensr
: problemas recorrentes que merecem ação preventiva.¦: recurring problems that deserve preventive action.
Portal · seguem em andamento¦Portal · still in progress
chamados do portal seguem em andamento¦portal tickets are still in progress
chamado do portal segue em andamento¦portal ticket is still in progress
no Sensr: acompanhar com as equipes responsáveis.¦in Sensr: follow up with the responsible teams.
Visão Geral · Destaques e Pontos de Atenção¦Overview · Highlights and Points of Attention
clique num item para ver os atendimentos¦click an item to view the support cases
Destaques¦Highlights
Pontos de Atenção¦Points of Attention
resolvidos no mesmo dia¦resolved on the same day
Sensr · chamados sem loja¦Sensr · tickets without a store
Com técnico vinculado¦With an assigned technician
Sem técnico vinculado¦Without an assigned technician
no portal¦in the portal
=Fonte¦Source
=Abertura¦Opened
=Fechamento¦Closed
Nenhum atendimento desta loja no período.¦No support cases for this store in the period.
Clique para ver por dia¦Click to view by day
Média por dia¦Average per day
Clique para ver todos os atendimentos¦Click to view all support cases
Clique para ver os atendimentos¦Click to view the support cases
Total Geral de Atendimentos¦Total Support Cases
Total geral de atendimentos¦Total support cases
abertos no Sensr¦opened in Sensr
Dados do Sensr não carregados: o total mostra só o portal de Natal.¦Sensr data not loaded: the total shows only the Christmas portal.
pelos técnicos nas lojas¦by technicians in the stores
Fila SEPHORA - NATAL¦SEPHORA - NATAL queue
dos 210 do portal¦of the 210 in the portal
do portal¦of the portal
Portal · com chamado na fila SEPHORA - NATAL¦Portal · with a ticket in SEPHORA - NATAL queue
sem chamado no Sensr¦without a ticket in Sensr
direto, sem passar pelo portal¦directly, not from the portal
Chamados por Dia¦Tickets per Day
somente lojas com técnico em loja¦only stores with an on-site technician
Portal de Natal x Fila SEPHORA - NATAL¦Christmas Portal x SEPHORA - NATAL queue
Chamados no Portal de Natal¦Tickets in the Christmas Portal
formalizados pelos técnicos nas lojas¦submitted by technicians in the stores
registrados automaticamente pelo portal¦registered automatically by the portal
% na fila¦% in queue
O técnico formaliza o chamado no Portal de Natal e o portal registra automaticamente na fila SEPHORA - NATAL.¦The technician submits the ticket in the Christmas Portal, and the portal automatically registers it in the SEPHORA - NATAL queue.
Eficiência do Portal Natal x ITSM Sensr¦Christmas Portal vs ITSM Sensr Efficiency
registros por dia¦registrations per day
Eficiência de registro em tempo real:¦Real-time registration efficiency:
dos chamados que os técnicos abriram no Portal Natal,¦of the tickets opened by technicians in the Christmas Portal,
foram registrados automaticamente na fila SEPHORA - NATAL do ITSM Sensr.¦were automatically registered in the SEPHORA - NATAL queue in ITSM Sensr.
Eficiência de registro¦Registration efficiency
somente lojas com técnico em loja · clique para ver¦only stores with an on-site technician · click to view
Abertos direto no Sensr · lojas com técnico¦Opened directly in Sensr · stores with a technician
Resolvidos · lojas com técnico¦Resolved · stores with a technician
Em andamento · lojas com técnico¦In progress · stores with a technician
Portal x Sensr · Fila SEPHORA - NATAL¦Portal x Sensr · SEPHORA - NATAL queue
chamado do portal que virou chamado no Sensr não entra em Abertos no Sensr · clique para ver¦portal tickets that became Sensr tickets are not counted in Opened in Sensr · click to view
=Por dia¦By day
por dia¦per day
ver detalhes →¦view details →
Total de chamados¦Total tickets
do portal de Natal¦from the Christmas portal
do Sensr¦from Sensr
Nenhum atendimento.¦No support cases.
Média por dia · atendimentos por dia¦Average per day · support cases per day
Média = portal¦Average = portal
chamados tratados¦tickets handled
÷¦÷
por dia. Clique num dia para ver os atendimentos.¦per day. Click a day to view the support cases.
dias¦days
Portal de Natal¦Christmas Portal
Sensr abertos¦Sensr opened
Sensr fechados¦Sensr closed
O Sensr conta¦Sensr counts
chamados tratados: abertos no período mais os abertos antes e fechados no período. Por isso abertos + fechados por dia passa de¦tickets handled: opened in the period plus those opened earlier and closed in the period. That is why opened + closed per day exceeds
: quem abriu e fechou no período aparece nas duas colunas.¦: tickets opened and closed in the period appear in both columns.
Atendimentos de¦Support cases on
Dados do Sensr não carregados.¦Sensr data not loaded.
Nenhum chamado confirmado no Sensr para este filtro. Rascunhos não são contabilizados.¦No confirmed Sensr tickets for this filter. Drafts are not counted.
chamados do Sensr.IT abertos ou fechados de¦Sensr.IT tickets opened or closed from
segue os filtros de data e loja¦follows the date and store filters
Chamados por categoria, total¦Tickets by category, total
Entraram e fecharam no período¦Opened and closed in the period
Entraram e fecharam depois de¦Opened and closed after
Entraram e seguem em andamento¦Opened and still in progress
Abertos antes de¦Opened before
e fechados no período¦and closed in the period
Entrada x Fechamento no Período¦Opened x Closed in the Period
clique nos números para ver os chamados¦click the numbers to view the tickets
Entraram no dia¦Opened on the day
Fechados no dia¦Closed on the day
=Entraram¦Opened
entraram¦opened
abertos de¦opened from
abertos¦opened
Fechados¦Closed
fechados no período¦closed in the period
=Saldo¦Balance
a mais do que entrou¦more than were opened
a mais do que fechamos¦more than we closed
fechamos¦we closed
Tratados Semana¦Handled in the Week
que entraram +¦opened +
anteriores¦earlier
Composição dos¦Breakdown of the
Entrada x fechamento por dia¦Opened x closed by day
número embaixo do dia = saldo (fechados − entraram)¦number below the day = balance (closed − opened)
Indicadores do Sensr¦Sensr indicators
Chamados Abertos¦Tickets Opened
no período¦in the period
solicitações¦requests
Chamados Fechados¦Tickets Closed
fechados até¦closed by
depois¦later
Lojas com Chamado¦Stores with Tickets
outras lojas no Sensr¦other stores in Sensr
Lojas sem Chamado¦Stores without Tickets
Todas as lojas ativas abriram chamado¦All active stores opened tickets
Principais Chamados¦Top Tickets
clique para detalhar¦click for details
Top 5 Lojas com Mais Chamados¦Top 5 Stores with Most Tickets
todas as lojas do Sensr¦all Sensr stores
Top 5 Lojas com Menos Chamados¦Top 5 Stores with Fewest Tickets
entre as que abriram chamado¦among those that opened tickets
barra = abertos no dia · ✓ = fechados no dia¦bar = opened on the day · ✓ = closed on the day
Chamados por Horário¦Tickets by Time of Day
hora do cadastro¦time created
Sensr · abertos no período¦Sensr · opened in the period
Sensr · fechados¦Sensr · closed
Sensr · escalonados para outros grupos¦Sensr · escalated to other groups
Sensr · chamados das lojas ativas¦Sensr · tickets from active stores
Sensr · abertos em¦Sensr · opened on
Sensr · abertos das¦Sensr · opened from
Sensr · chamados que entraram no período¦Sensr · tickets opened in the period
Sensr · chamados fechados no período¦Sensr · tickets closed in the period
Sensr · fechados que entraram no período¦Sensr · closed and opened in the period
Sensr · abertos antes de¦Sensr · opened before
Sensr · entraram no período e fecharam depois¦Sensr · opened in the period and closed later
Sensr · chamados tratados no período¦Sensr · tickets handled in the period
Clique num número para ver os chamados.¦Click a number to view the tickets.
Sensr · entraram em¦Sensr · opened on
Sensr · fechados em¦Sensr · closed on
Sensr · ranking de lojas com mais chamados¦Sensr · ranking of stores with most tickets
Sensr · ranking de lojas com menos chamados¦Sensr · ranking of stores with fewest tickets
Todas as lojas que abriram chamado no Sensr no período¦All stores that opened Sensr tickets in the period
chamado(s) abertos por pessoas, sem loja, ficam fora do ranking¦ticket(s) opened by people, without a store, are left out of the ranking
Clique numa loja para ver os chamados.¦Click a store to view the tickets.
Principal categoria¦Main category
após o período¦after the period
Fechado¦Closed
sem data no relatório¦no date in the report
=Solicitante¦Requester
Voltar ao ranking¦Back to the ranking
← Voltar¦← Back
Resumo¦Summary
Nenhuma solicitação.¦No requests.
Problemas técnicos = acionamentos sem as dúvidas de procedimento. Clique numa loja para ver os acionamentos.¦Technical problems = requests excluding procedure questions. Click a store to view the requests.
Problemas técnicos¦Technical problems
Lojas que não acionaram¦Stores that did not request support
Lojas ativas no filtro¦Active stores in the filter
Nenhuma loja.¦No stores.
O gerador de imagem não carregou.¦The image generator did not load.
Gerando imagem…¦Generating image…
=Sudeste¦Southeast
=Sul¦South
=Norte¦North
=Nordeste¦Northeast
=Centro-Oeste¦Central-West
Escalado para Service Desk¦Escalated to Service Desk
=Pendente¦Pending
Atendimento em loja¦In-store support
=Vinculado¦Linked
Dados atualizados¦Data refreshed
Falha ao atualizar. Volte ao Portal do Cliente.¦Refresh failed. Return to the Client Portal.
Falha ao atualizar. Reabra a Coordenação.¦Refresh failed. Reopen Coordination.
Cole o link de leitura¦Paste the read-only link
Sephora | Ambientes de Operação¦Sephora | Operation Environments
Operação Técnica¦Technical Operation
Allied IT · Atendimento em loja¦Allied IT · In-store support
Escolha seu ambiente¦Choose your environment
ATENDIMENTO EM LOJA¦IN-STORE SUPPORT
Entre com seu login simples (nome.loja) e a senha da operação. Após entrar, valide o QR Code para iniciar o expediente e registrar atendimentos.¦Sign in with your simple login (name.store) and the operation password. Then validate the QR code to start your shift and log support cases.
Abrir atendimento¦Open technician area
EQUIPE INTERNA¦INTERNAL TEAM
Organize plantões, acompanhe os horários e consulte chamados. Use a mesma sessão da Coordenação.¦Organize shifts, follow schedules and look up tickets. Uses the same session as Coordination.
Abrir Service Desk¦Open Service Desk
GESTÃO¦MANAGEMENT
Gerencie técnicos, pontos de validação e o link de leitura do Cliente. Acesso por e-mail autorizado.¦Manage technicians, validation points and the Client read-only link. Access by authorized e-mail.
Entrar na Coordenação¦Enter Coordination
SOMENTE LEITURA¦READ-ONLY
Abra o link protegido de sete dias enviado pela Coordenação ou cole o link abaixo para acessar a tela de login.¦Open the protected seven-day link sent by Coordination or paste the link below to reach the sign-in screen.
Abrir portal¦Open portal
Operação Natal · Horário de Brasília · A demonstração não grava na base compartilhada.¦Christmas Operation · Brasília time · The demo does not write to the shared database.
Operação Natal¦Christmas Operation
Confira o link enviado pela Coordenação.¦Check the link sent by Coordination.
Permita pop-ups deste site para gerar a RAT.¦Allow pop-ups from this site to generate the service report.
Buscar loja, técnico ou plantão¦Search store, technician or shift
Sephora | Console Service Desk¦Sephora | Service Desk Console
Console Service Desk¦Service Desk Console
Allied IT · Operação N1 e Monitoramento ao Vivo¦Allied IT · L1 Operation and Live Monitoring
AMBIENTE SERVICE DESK¦SERVICE DESK ENVIRONMENT
Operação N1 · Monitoramento em Tempo Real¦L1 Operation · Real-time Monitoring
＋ Alocar plantão¦＋ Assign shift
Console Service Desk · Allied IT · Power Automate simulado · Horário UTC−3.¦Service Desk Console · Allied IT · Simulated Power Automate · Time zone UTC−3.
Checkpoint enviado pelo Service Desk ·¦Checkpoint sent by Service Desk ·
Checkpoint QR solicitado pelo Service Desk às¦QR checkpoint requested by Service Desk at
resolvido pelo Service Desk ·¦resolved by Service Desk ·
baixado pelo Service Desk.¦closed by Service Desk.
Substituir técnico¦Replace technician
Loja:¦Store:
· Plantão¦· Shift
Técnico atual:¦Current technician:
O mesmo código/OS será mantido.¦The same code/work order will be kept.
Novo técnico substituto¦New replacement technician
Telefone (opcional)¦Phone (optional)
Nova previsão de entrada¦New expected check-in
Confirmar substituição¦Confirm replacement
Informe um técnico diferente do atual.¦Enter a technician different from the current one.
Escolha um técnico vinculado à loja.¦Choose a technician assigned to the store.
Substituição de técnico:¦Technician replacement:
Técnico substituído em¦Technician replaced on
Fixar no ponto de validação técnica da loja. Rotação de segredo exclusiva da Coordenação.¦Post at the store's technical validation point. Secret rotation is exclusive to Coordination.
Fechamento Diário da Operação¦Daily Operation Closing
Status / Exceções¦Status / Exceptions
(sem tokens ou documentos pessoais).¦(no tokens or personal documents).
Ex. PL-2001¦E.g. PL-2001
Alocar plantão na loja¦Assign shift to the store
Código do plantão / OS¦Shift code / Work order
=Serviço¦Service
=Entrada¦Check-in
=Saída¦Check-out
Salvar plantão¦Save shift
Código já existente.¦Code already exists.
Plantão alocado pelo Service Desk¦Shift assigned by Service Desk
Selecione um técnico cadastrado para esta loja.¦Select a technician registered for this store.
· janela¦· window
⇄ Trocar técnico¦⇄ Replace technician
⇄ Trocar¦⇄ Replace
✓ Ponto de validação técnica confirmado na entrada¦✓ Technical validation point confirmed at check-in
Link do técnico¦Technician link
Envie manualmente ao técnico (não incluir em e-mails do Sensr):¦Send manually to the technician (do not include in Sensr e-mails):
Copiar link do técnico¦Copy technician link
Resolver SD¦Resolve SD
✓ Link copiado!¦✓ Link copied!
alerta(s) ativo(s)¦active alert(s)
Ver alertas¦View alerts
Central de Alertas e Exceções¦Alerts and Exceptions Center
Total de alertas¦Total alerts
Segurança / Fraude¦Security / Fraud
Alertas ativos¦Active alerts
=Prioridade¦Priority
=Ocorrência¦Occurrence
Chamados Registrados nas Lojas¦Tickets Logged in Stores
Ver plantão ›¦View shift ›
Alertas Checkpoint / QR¦Checkpoint / QR Alerts
apoio SD¦SD support
Engemon IT | Área do Técnico¦Engemon IT | Technician Area
OPERAÇÃO¦OPERATION
Parceira do projeto¦Project partner
Gestão e tecnologia do painel¦Panel management and technology
Operação técnica Engemon IT · Natal 2026 · UTC−3¦Engemon IT technical operation · Christmas 2026 · UTC−3
LINK TESTE ATIVO¦TEST LINK ACTIVE
Engemon IT · Checkpoint Randômico¦Engemon IT · Random Checkpoint
Valide o Ponto de validação técnica de¦Validate the technical validation point of
em até 15 min.¦within 15 min.
=Lanterna¦Flashlight
=Ampliar¦Zoom in
=Reduzir¦Zoom out
Apagar lanterna¦Turn off flashlight
Abrindo a câmera…¦Opening the camera…
Digitar código verificador¦Type verification code
Código verificador¦Verification code
Use o código exibido abaixo do QR da loja.¦Use the code shown below the store's QR.
Validar código¦Validate code
Voltar à câmera¦Back to the camera
A câmera não forneceu imagem.¦The camera did not provide an image.
Se preferir, digite o código abaixo do QR. A câmera continua ativa.¦If you prefer, type the code below the QR. The camera stays on.
Afaste o celular um pouco, evite reflexos e mantenha o QR inteiro na moldura.¦Move the phone back a little, avoid reflections and keep the whole QR in the frame.
Leitura assistida · mantenha o celular firme e centralize o QR.¦Assisted scan · hold the phone steady and center the QR.
Enquadre o QR inteiro na moldura e mantenha o celular firme.¦Fit the whole QR in the frame and hold the phone steady.
Validando a loja…¦Validating the store…
Não foi possível validar.¦Could not validate.
Confira o código e tente novamente.¦Check the code and try again.
Confira o QR da loja ou digite o verificador.¦Check the store's QR or type the verifier.
Tentativa bloqueada (QR):¦Blocked attempt (QR):
Câmera não disponível neste navegador.¦Camera not available in this browser.
Sem acesso à câmera. Você pode validar pelo código da loja.¦No camera access. You can validate with the store code.
Leitura automática indisponível.¦Automatic scanning unavailable.
Câmera indisponível. Use o verificador da loja.¦Camera unavailable. Use the store verifier.
Use o código verificador da loja.¦Use the store verification code.
PRÉVIA¦PREVIEW
Confira a loja vinculada.¦Check the assigned store.
Expediente aberto na loja¦Shift opened in store
· Ponto de validação técnica validado¦· Technical validation point validated
Check-in presencial na loja¦On-site check-in in store
· Falhas Health Check:¦· Health Check failures:
Falhas¦Failures
=Falha¦Failure
Check-in registrado ·¦Check-in recorded ·
Checkpoint randômico confirmado (QR) ·¦Random checkpoint confirmed (QR) ·
⚠ Foto repetida¦⚠ Repeated photo
editado pelo técnico ·¦edited by the technician ·
Solicitar apoio Service Desk¦Request Service Desk support
Preencha o resumo e as pendências para finalizar.¦Fill in the summary and pending items to finish.
Informe o nome e o cargo do responsável da loja.¦Enter the name and role of the store contact.
Reabrir o expediente para completar a RAT?¦Reopen the shift to complete the service report?
Não foi possível reabrir.¦Could not reopen.
=Limpar¦Clear
Conferir a RAT¦Review the service report
Mostre ao responsável da loja. Depois das duas assinaturas, confirme.¦Show it to the store contact. After both signatures, confirm.
Relatório de atendimento técnico¦Technical service report
Assinatura do responsável da loja¦Store contact signature
Assinatura do técnico¦Technician signature
Voltar e corrigir¦Go back and correct
Confirmar e encerrar¦Confirm and finish
Faltam as assinaturas do responsável da loja e do técnico.¦The store contact and technician signatures are missing.
Expediente encerrado ·¦Shift ended ·
Expediente encerrado¦Shift ended
Link individual inválido ou expirado para este navegador. Solicite um novo link ao Service Desk.¦Individual link invalid or expired for this browser. Request a new link from the Service Desk.
Aguardando início¦Waiting to start
Em loja ·¦In store ·
Prévia Engemon IT¦Engemon IT preview
· Simulação local. Nada será enviado ao Sensr. Ao recarregar a página, os dados serão apagados.¦· Local simulation. Nothing will be sent to Sensr. Reloading the page erases the data.
Ambiente de teste do técnico¦Technician test environment
Técnico autenticado¦Technician signed in
Check-in em loja¦In-store check-in
Confira os equipamentos e avance para simular o atendimento.¦Check the equipment and continue to simulate the service.
Confira os equipamentos e escaneie o QR Code da loja para iniciar o atendimento.¦Check the equipment and scan the store's QR code to start the service.
Equipamentos · toque para indicar uma falha¦Equipment · tap to report a failure
✕ Falha¦✕ Failure
Observação inicial (opcional)¦Initial note (optional)
GPS desativado na prévia.¦GPS disabled in the preview.
Ao validar o QR, o portal solicitará sua localização.¦When validating the QR, the portal will ask for your location.
Avançar para o atendimento¦Continue to service
Escanear QR Code¦Scan QR Code
Atendimento encerrado ·¦Service finished ·
Reabrir expediente e gerar a RAT¦Reopen shift and generate the service report
Reiniciar simulação¦Restart simulation
Chamados da loja¦Store tickets
no turno¦in the shift
Ex.: PDV 02, Mobile 51¦E.g.: POS 02, Mobile 51
O que ocorreu e qual foi a solução aplicada¦What happened and which solution was applied
Foto ao vivo (opcional)¦Live photo (optional)
📷 Tirar / anexar foto¦📷 Take / attach photo
Registrar chamado¦Log ticket
✎ Editar¦✎ Edit
Nenhum chamado registrado ainda neste expediente.¦No tickets logged in this shift yet.
Finalizar Atendimento / Check-out¦Finish Service / Check-out
Gerar resumo pelos chamados¦Generate summary from tickets
Sem pendências¦No pending items
Síntese das atividades realizadas¦Summary of the activities performed
Resumo do atendimento¦Service summary
Descreva pendências ou clique em Sem pendências¦Describe pending items or click No pending items
Ex.: Supervisora¦E.g.: Supervisor
Responsável da loja (gerente ou supervisor)¦Store contact (manager or supervisor)
=Cargo¦Role
Nº de série / Patrimônio (opcional)¦Serial / Asset number (optional)
Conferir RAT e assinar¦Review service report and sign
Validar QR Code da loja¦Validate store QR Code
Obtendo localização…¦Getting location…
Checkpoint Randômico · Ponto de validação técnica¦Random Checkpoint · Technical validation point
sem registro¦no record
nenhum previsto¦none expected
a confirmar¦to be confirmed
conforme cadastro¦as registered
pendente¦pending
simulado¦simulated
=ausente¦absent
domingo¦Sunday
=segunda¦Monday
=terça¦Tuesday
=quarta¦Wednesday
=quinta¦Thursday
=sexta¦Friday
sábado¦Saturday
Sem categoria¦Uncategorized
Finalizado¦Finished
Aguardando fornecedor¦Waiting for supplier
Aguardando Visita Técnica¦Waiting for Technical Visit
Aguardando Processo Interno¦Waiting for Internal Process
Aguardando projeto¦Waiting for project
Aguardando solicitante¦Waiting for requester
Aguardando¦Waiting
=Aberto¦Open
=Cancelado¦Cancelled
PDV/Hardware¦POS/Hardware
PDV - Tela Cliente¦POS - Customer Display
Conectividade e Internet¦Connectivity and Internet
=Indisponível¦Unavailable
=Lentidão¦Slowness
=Erro¦Error
Ar Condicionado¦Air Conditioning
Ar condicionado não gela¦Air conditioning not cooling
Cadastro de Mercadoria¦Product Registration
Estação de Trabalho¦Workstation
Instalação / Configuração¦Installation / Configuration
Erro ao Emitir Nota¦Invoice Issuing Error
Acessos e Contas¦Access and Accounts
=Desbloqueio¦Unlock
Sistemas / Portais¦Systems / Portals
Estoque¦Stock
Voucher Promocional¦Promotional Voucher
Erro ao Gerar Troca¦Exchange Generation Error
Caixa Aberto¦Open Cash Register
Reset de Senha¦Password Reset
=Tesouraria¦Treasury
Aparelho Danificado¦Damaged Device
Clientes BC¦BC Customers
Sistema não inicializa / Tentando conexão ao endereço¦System does not start / Trying to connect to address
Falha Elétrica No Quarto¦Electrical Failure in the Room
=Elétrica¦Electrical
=Gerência¦Management
Impressora Multifuncional¦Multifunction Printer
Iluminação - Curto circuito¦Lighting - Short circuit
Reposição de Toner¦Toner Replacement
Troca de Toner¦Toner Change
Porta de Enrolar¦Rolling Door
Não Abre¦Does Not Open
Não Fecha¦Does Not Close
=Revogação¦Revocation
Devoluções / Reembolso¦Returns / Refund
=Pagamentos¦Payments
Ajuste de cadastro¦Record adjustment
Promoções / Descontos¦Promotions / Discounts
=Criação¦Creation
Liberação de Sites¦Website Release
Prev.¦Exp.
Ex.:¦E.g.:
Ligar para¦Call
Status de¦Status of
Acao invalida¦Invalid action
Acesso restrito à gestão¦Access restricted to management
Acesso restrito¦Restricted access
Cadastro inativo ou alterado. Entre novamente.¦Record inactive or changed. Sign in again.
Cadastro inativo ou alterado.¦Record inactive or changed.
Confira o QR¦Check the QR
Conflito de cadastro¦Record conflict
Conflito de visitas¦Visit conflict
GPS obrigatório para realizar o check-in.¦GPS is required to check in.
Há dois técnicos ativos com o login¦There are two active technicians with the login
Ajuste o cadastro antes.¦Fix the record first.
Informe nome e loja válidos.¦Enter a valid name and store.
Informe um código de loja válido com 4 dígitos.¦Enter a valid 4-digit store code.
Informe um e-mail válido (3 a 120 caracteres).¦Enter a valid e-mail (3 to 120 characters).
Informe um usuário ou e-mail válido (3 a 120 caracteres).¦Enter a valid user or e-mail (3 to 120 characters).
Informe uma senha com 8 a 128 caracteres.¦Enter a password with 8 to 128 characters.
Já existe outro técnico ativo com este primeiro nome nesta loja.¦There is already another active technician with this first name in this store.
Já existe um expediente aberto.¦There is already an open shift.
Link expirado ou revogado¦Link expired or revoked
Loja diferente da OS¦Store differs from the work order
Loja invalida¦Invalid store
Não há expediente recente para reabrir.¦There is no recent shift to reopen.
Operacao desconhecida¦Unknown operation
OS divergente¦Work order mismatch
OS indisponivel¦Work order unavailable
QR Code inválido para a loja¦Invalid QR code for store
QR Code não encontrado para esta loja.¦QR code not found for this store.
Registro mudou. Recarregue o painel.¦Record changed. Reload the panel.
Reserva inexistente¦Reservation not found
Sem arquivo pendente¦No pending file
Técnico inativo ou não encontrado.¦Technician inactive or not found.
Turno invalido¦Invalid shift
Verifique nome, loja e QR¦Check name, store and QR
Visita indisponivel¦Visit unavailable
Acesso temporariamente bloqueado por tentativas inválidas. Aguarde alguns minutos.¦Access temporarily locked due to invalid attempts. Wait a few minutes.
Código inválido. Espere o próximo código do aplicativo e tente de novo.¦Invalid code. Wait for the next code in the app and try again.
Há mais de um técnico ativo com este primeiro nome nesta loja. Peça ajuste à Coordenação.¦There is more than one active technician with this first name in this store. Ask Coordination to fix it.
Link inválido, expirado ou revogado pela Coordenação.¦Link invalid, expired or revoked by Coordination.
Muitas tentativas inválidas. Acesso bloqueado por 5 minutos.¦Too many invalid attempts. Access locked for 5 minutes.
Muitos códigos errados. Aguarde 5 minutos.¦Too many wrong codes. Wait 5 minutes.
Use o formato nome.loja (ex.: marina.2303).¦Use the format name.store (e.g.: marina.2303).
Usuário ou senha inválidos. Confira nome.loja e a senha da operação.¦Invalid user or password. Check name.store and the operation password.
Usuário ou senha inválidos. Restam¦Invalid user or password. Remaining:
tentativa(s)¦attempt(s)
tentativas¦attempts
tentativa¦attempt
Usuário ou senha inválidos¦Invalid user or password
Usuário ou senha inválidos.¦Invalid user or password.
=Som¦Sound
`
// One-Page: conteudo nasce em ingles (vem do banco)
const EN_PT=`
Sephora | Operation One-Page¦Sephora | One-Page da Operação
Christmas Operation 2026 One-Page¦One-Page Operação Natal 2026
Executive summary · December 19–24, 2026 · Allied IT · Sephora · Engemon¦Resumo executivo · 19 a 24 de dezembro de 2026 · Allied IT · Sephora · Engemon
The One-Page has not been loaded into the database yet.¦A One-Page ainda não foi carregada no banco.
Summary¦Resumo
Tickets registered in Sensr · stores with vs without an on-site technician¦Chamados registrados no Sensr · lojas com técnico x sem técnico in loco
tickets with a technician¦chamados com técnico
tickets without a technician¦chamados sem técnico
21 stores · 9.6 per store¦21 lojas · 9,6 por loja
28 stores · 2.0 per store¦28 lojas · 2,0 por loja
resolved with a technician¦resolvidos com técnico
resolved without a technician¦resolvidos sem técnico
198 of 202 tickets¦198 dos 202 chamados
48 of 56 tickets¦48 dos 56 chamados
4 with a technician · 8 without¦4 com técnico · 8 sem técnico
202 tickets¦202 chamados
56 tickets¦56 chamados
Tickets registered in Sensr per store¦Chamados registrados no Sensr por loja
With a technician¦Com técnico
Without a technician¦Sem técnico
Preventive¦Preventiva
Password reset¦Reset de senha
Account unlock¦Desbloqueio
Top categories¦Principais categorias
With vs without an on-site technician¦Com técnico x sem técnico in loco
Stores with a technician¦Lojas com técnico
Most tickets:¦Mais abriu:
Fewest tickets:¦Menos abriu:
1 ticket¦1 chamado
0 tickets¦0 chamados
25 tickets¦25 chamados
6 tickets¦6 chamados
Most requested category¦Categoria mais acionada
74 tickets · 29%¦74 chamados · 29%
69 with a technician · 5 without¦69 com técnico · 5 sem técnico
Incidents¦Incidentes
Requests¦Requisições
180 with a technician · 39 without¦180 com técnico · 39 sem técnico
22 with a technician · 17 without¦22 com técnico · 17 sem técnico
Stores without a technician¦Lojas sem técnico
Portal x Sensr · stores with a technician · excludes rejected, cancelled and test tickets¦Portal x Sensr · lojas com técnico · sem rejeitados, cancelados e testes
opened in the portal¦abertos no portal
logged by technicians¦registrados pelos técnicos
in SEPHORA - NATAL queue¦na fila SEPHORA - NATAL
96% of portal tickets¦96% dos chamados do portal
opened in Sensr¦abertos no Sensr
directly, not from the portal¦direto, sem passar pelo portal
resolved¦resolvidos
94% of all 284 tickets¦94% dos 284 chamados
6% of all 284 tickets¦6% dos 284 chamados
93% of all 284 tickets¦93% dos 284 chamados
in progress¦em andamento
7% of all 284 tickets¦7% dos 284 chamados
Support activity for the period¦Atendimentos do período
December 19–24, 2026 · stores with a technician¦19 a 24 de dezembro de 2026 · lojas com técnico
By day¦Por dia
Portal Natal vs SEPHORA - NATAL queue¦Portal Natal x fila SEPHORA - NATAL
These are the same tickets in both places, so they are not added together.¦São os mesmos chamados nos dois lugares, por isso não se somam.
The technician opens the ticket in Portal Natal and it is registered in the SEPHORA - NATAL queue in Sensr.¦O técnico abre o chamado no Portal Natal e ele é registrado na fila SEPHORA - NATAL do Sensr.
202 of the 210 (96%) were registered in the queue; the other 8 count as closed.¦202 dos 210 (96%) foram registrados na fila; os outros 8 contam como fechados.
Opened in Portal Natal¦Abertos no Portal Natal
% in queue¦% na fila
In the SEPHORA - NATAL queue¦Na fila SEPHORA - NATAL
· in SEPHORA - NATAL queue¦· na fila SEPHORA - NATAL
Total tickets¦Total de chamados
Top stores by tickets (portal)¦Lojas com mais chamados (portal)
Qty.¦Qtd.
Top categories (all stores)¦Categorias (todas as lojas)
POS¦PDV
Open cash register¦Caixa aberto
Mobile POS¦PDV Mobile
Product registration¦Cadastro de produtos
Technician replacements¦Trocas de técnico
8 replacements across 5 stores¦8 trocas em 5 lojas
Date¦Data
Store¦Loja
Out¦Saiu
In¦Entrou
Reason¦Motivo
Scheduled technician¦Técnico escalado
Car accident on the way to the store¦Acidente de carro a caminho da loja
Client request: immobilized arm¦Pedido do cliente: braço imobilizado
Withdrew¦Desistiu
Did not want to continue on the project¦Não quis continuar no projeto
Engemon operational replacement¦Troca operacional da Engemon
Store coverage¦Cobertura das lojas
Portal / SEPHORA - NATAL queue¦Portal / fila SEPHORA - NATAL
stores with a technician¦lojas com técnico
stores without a technician¦lojas sem técnico
210 / 202 tickets¦210 / 202 chamados
56 opened in Sensr¦56 abertos no Sensr
Opened in Sensr, not from the portal: 74 with a technician + 56 without + 6 Head Office = 136¦Abertos no Sensr, sem passar pelo portal: 74 com técnico + 56 sem + 6 escritório = 136
in portal,¦no portal,
`
const LIGA={de:'of',do:'of the',da:'of the',dos:'of the',das:'of the',a:'to',e:'and',em:'on',com:'with',sem:'without',no:'in the',na:'in the',por:'per','às':'to','até':'until',para:'to',contra:'versus',mais:'more',ou:'or'}
const DS={Dom:'Sun',Seg:'Mon',Ter:'Tue',Qua:'Wed',Qui:'Thu',Sex:'Fri','Sáb':'Sat'}
const letra=/\p{L}/u,re=s=>s.replace(/[.*+?^${}()|[\]\\\/]/g,'\\$&')
const cx=(s,f)=>s.charAt(0)[f]()+s.slice(1)
function dicionario(txt){
 const exato=new Map(),parte=new Map()
 txt.trim().split('\n').forEach(l=>{
  let [a,b]=l.split('¦');if(b==null)return
  const so=a[0]==='=';if(so)a=a.slice(1)
  const pares=[[a,b],[cx(a,'toLowerCase'),cx(b,'toLowerCase')],[cx(a,'toUpperCase'),cx(b,'toUpperCase')]]
  pares.forEach(([x,y],i)=>{if(i&&exato.has(x))return;exato.set(x,y);if(!so)parte.set(x,y)})
  if(!exato.has(a.toUpperCase()))exato.set(a.toUpperCase(),b.toUpperCase())
 })
 const ks=[...parte.keys()].filter(k=>letra.test(k)).sort((x,y)=>y.length-x.length)
 const rx=new RegExp(ks.map(k=>(letra.test(k[0])?'(?<![\\p{L}\\p{N}])':'')+re(k)+(letra.test(k[k.length-1])?'(?![\\p{L}\\p{N}])':'')).join('|'),'gu')
 return {exato,parte,rx}
}
let D1,D2
const MES={'12':'Dec','01':'Jan'}
const numeros=s=>s.replace(/(?<![\d/])([0-3]\d)\/(12|01)(?:\/(\d{4}))?(?![\d/])/g,(_,d,m,a)=>MES[m]+' '+(+d)+(a?', '+a:'')).replace(/(\d),(\d{1,2})(?!\d)/g,'$1.$2').replace(/(\d) a (?=\d|Dec|Jan)/g,'$1 to ').replace(/(\d) de (?=\d)/g,'$1 of ')
const memo=new Map()
function ingles(s){
 if(memo.has(s))return memo.get(s)
 D1=D1||dicionario(PT_EN)
 const m=s.match(/^(\s*)([\s\S]*?)(\s*)$/),t=m[2].replace(/\s+/g,' ');let r=null
 if(!t)r=s
 else if(!letra.test(t)||/^[\d\s.,%·−+:/h-]+$/.test(t))r=numeros(t)
 else if(D1.exato.has(t))r=D1.exato.get(t)
 else if(/^(Dom|Seg|Ter|Qua|Qui|Sex|Sáb)(?= \d|:|$)/.test(t))r=numeros(t.replace(/^\S{3}/,x=>DS[x]||x))
 else{
  const p=[];let i=0,cob=0
  for(const g of t.matchAll(D1.rx)){if(g.index>i)p.push([0,t.slice(i,g.index)]);p.push([1,D1.parte.get(g[0])]);cob+=g[0].length;i=g.index+g[0].length}
  if(i<t.length)p.push([0,t.slice(i)])
  let solto=0
  p.forEach(x=>{if(!x[0])for(const w of x[1].match(/[\p{L}\p{N}.@_-]*\p{L}[\p{L}\p{N}.@_-]*/gu)||[])if(!(w in LIGA)&&!/^(\d+h\d*|min|vs|p\.p\.)$/.test(w)&&!/[\d@]/.test(w)&&/^\p{Ll}/u.test(w))solto+=w.length})
  // aviso conhecido seguido de detalhe tecnico: traduz o aviso e mantem o detalhe
  if(p[0]&&p[0][0]&&/[.:]$/.test(p[0][1])&&p[0][1].length>9)solto=0
  // texto digitado por pessoas quase nao casa com o dicionario: fica como esta
  if(cob&&(!solto||cob/(cob+solto)>=.7))r=numeros(p.map(([k,x])=>k?x:/(?<![\p{L}])\p{Lu}[\p{L}]/u.test(x)?x:x.replace(/(?<![\p{L}\p{N}])\p{Ll}+(?![\p{L}\p{N}])/gu,w=>LIGA[w]||w)).join(''))
  else if(/^[\p{Lu}\d]/u.test(t)&&/\d\d\/12/.test(t)&&!solto&&t.length<40)r=numeros(t)
 }
 if(r==null&&/\d,\d+(%| portal|\)| Sensr)/.test(t)&&t.length<60)r=numeros(t)
 r=r==null?s:t===r?s:m[1]+r+m[3]
 if(memo.size>6000)memo.clear()
 memo.set(s,r);return r
}
function portugues(s){
 D2=D2||dicionario(EN_PT)
 const m=s.match(/^(\s*)([\s\S]*?)(\s*)$/),t=m[2];if(!t)return s
 const q=D2.exato.get(t);if(q)return m[1]+q+m[3]
 const d=t.match(/^Dec (\d+)$/);if(d)return m[1]+d[1].padStart(2,'0')+'/12'+m[3]
 return s.replace('(returned)','(retornou)').replace('(backup)','(reserva)').replace(/: (\d+) in portal, (\d+) in SEPHORA - NATAL queue$/,': $1 no portal, $2 na fila SEPHORA - NATAL')
}

const CH='natal.idioma'
const padrao=document.documentElement.hasAttribute('data-ingles')?'en':'pt'
const ler=()=>{try{const v=localStorage.getItem(CH);return v==='en'||v==='pt'?v:null}catch{return null}}
let lang=ler()||padrao
const orig=new WeakMap(),ATR=['placeholder','title','aria-label','alt']
const muda=(s,el)=>{const nasceEn=!!(el&&el.closest('[data-en]'));return nasceEn?(lang==='pt'?portugues(s):s):(lang==='en'?ingles(s):s)}
function texto(n){
 const p=n.parentElement;if(!p||/^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT)$/.test(p.tagName)||p.closest('[translate="no"]'))return
 let o=orig.get(n);if(!o||o.v!==n.data)o={s:n.data}
 const v=muda(o.s,p)
 // opcao sem value usa o proprio texto como valor: guarda o original antes de trocar
 if(p.tagName==='OPTION'&&v!==o.s&&!p.hasAttribute('value'))p.setAttribute('value',o.s.trim())
 o.v=v;orig.set(n,o);if(n.data!==v)n.data=v
}
function atributos(el){
 for(const a of ATR){
  if(!el.hasAttribute(a)||el.closest('[translate="no"]'))continue
  const at=el.getAttribute(a);let m=orig.get(el);if(!m)orig.set(el,m={})
  if(!m[a]||m[a].v!==at)m[a]={s:at}
  const v=muda(m[a].s,el);m[a].v=v;if(v!==at)el.setAttribute(a,v)
 }
}
function percorre(raiz){
 if(raiz.nodeType===3)return texto(raiz)
 if(raiz.nodeType!==1&&raiz.nodeType!==9)return
 if(raiz.nodeType===1)atributos(raiz)
 const w=document.createTreeWalker(raiz,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT)
 let n;const l=[];while(n=w.nextNode())l.push(n)
 l.forEach(x=>x.nodeType===3?texto(x):atributos(x))
}
const BR='<svg viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" fill="#009739"/><path d="M14 2.4 25.4 10 14 17.6 2.6 10z" fill="#FEDD00"/><circle cx="14" cy="10" r="4.6" fill="#012169"/><path d="M9.6 8.9c3.2-.5 6.400.4 8.600 2.700" fill="none" stroke="#fff" stroke-width="1.1"/></svg>'
const US='<svg viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" fill="#fff"/>'+[0,1,2,3,4,5,6].map(i=>'<rect y="'+(i*3.077).toFixed(2)+'" width="28" height="1.54" fill="#B22234"/>').join('')+'<rect width="12" height="10.770" fill="#3C3B6E"/>'+[1.8,4.2,6.6,9].map((y,j)=>[2,4.700,7.4,10].map(x=>'<circle cx="'+(x+(j%2?-.6:.4))+'" cy="'+y+'" r=".62" fill="#fff"/>').join('')).join('')+'</svg>'
const css=document.createElement('style')
css.textContent='#idioma{display:inline-flex;gap:0;border:1px solid #d0d0d0;border-radius:999px;overflow:hidden;background:#fff;flex:none;font-family:Inter,Arial,sans-serif}#cloudBar #idioma button,#idioma button{display:inline-flex;width:auto;margin:0;align-items:center;gap:6px;border:0;border-radius:0;background:#fff;color:#111;padding:6px 12px;min-height:30px;font-size:12.5px;font-weight:600;line-height:1;cursor:pointer}#cloudBar #idioma button[aria-pressed=true],#idioma button[aria-pressed=true]{background:#111;color:#fff}#idioma button:focus-visible{outline:2px solid #E60023;outline-offset:-3px}#idioma svg{width:21px;height:15px;border-radius:2px;flex:none;box-shadow:0 0 0 1px rgba(0,0,0,.15)}#idiomaBarra{display:flex;justify-content:flex-end;padding:8px 14px;background:#fff}@media print{#idioma,#idiomaBarra{display:none!important}}'
document.head.append(css)
const cx1=document.createElement('div');cx1.id='idioma';cx1.setAttribute('role','group');cx1.setAttribute('aria-label','Idioma / Language');cx1.setAttribute('translate','no');cx1.setAttribute('data-html2canvas-ignore','')
cx1.innerHTML='<button type="button" data-l="pt" lang="pt-BR">'+BR+'Português</button><button type="button" data-l="en" lang="en">'+US+'Inglês</button>'
cx1.querySelectorAll('button').forEach(b=>b.onclick=()=>{lang=b.dataset.l;try{localStorage.setItem(CH,lang)}catch{}aplicar()})
function lugar(){
 // a tela do tecnico esconde a barra do topo: nesse caso o botao ganha uma faixa propria
 let barra=document.getElementById('cloudBar');if(barra&&getComputedStyle(barra).display==='none')barra=null
 let minha=document.getElementById('idiomaBarra')
 if(barra){if(cx1.parentNode!==barra)barra.append(cx1);if(minha)minha.remove()}
 else if(!minha||cx1.parentNode!==minha){minha?.remove();minha=document.createElement('div');minha.id='idiomaBarra';minha.append(cx1);document.body.prepend(minha)}
}
function marca(){
 document.documentElement.lang=lang==='en'?'en':'pt-BR'
 cx1.querySelectorAll('button').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.l===lang);b.lastChild.data=lang==='en'?(b.dataset.l==='pt'?'Portuguese':'English'):(b.dataset.l==='pt'?'Português':'Inglês')})
}
const obs=new MutationObserver(ms=>{
 if(lang==='en'||padrao==='en')ms.forEach(m=>{if(m.type==='childList')m.addedNodes.forEach(n=>{if(n.isConnected)percorre(n)});else if(m.type==='characterData')texto(m.target);else atributos(m.target)})
 lugar()
})
function aplicar(){marca();percorre(document.documentElement);lugar()}
for(const f of ['alert','confirm','prompt']){const o=window[f].bind(window);window[f]=(m,...r)=>o(lang==='en'?String(m??'').split('\n').map(ingles).join('\n'):m,...r)}
window.addEventListener('storage',e=>{if(e.key===CH){lang=ler()||padrao;aplicar()}})
aplicar()
obs.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATR})
window.Idioma={atual:()=>lang,traduzir:s=>lang==='en'?ingles(s):s}
})()
