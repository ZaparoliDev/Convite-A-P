# Convite final: Alvaro & Priscila

Esta é a versão **final** do convite: uma cópia da **Estrelas v1.8** (`../estrelas/v1.8/`), separada em 08/12/2026.
Daqui em diante, este é o convite oficial. As pastas `estrelas/` e `folhagem/` ficam só como histórico.

## Dados
- **Data:** sábado, 13/02/2027, às 15h.
- **Local:** Chácara Sítio do Paiolzinho, Av. Helmut Hermes Hans Louis Baxmann, 1199, Ferraz de Vasconcelos – SP, CEP 08509-000.
- **Confirmação de presença:** até 05/02/2027.
- **Tema:** claro por padrão, com o botão de sol/lua para o escuro. A entrada só aparece na 1ª visita (`?entrada=1` mostra de novo).

## Arquivos
| Arquivo | O que é |
|---|---|
| `index.html` | O convite |
| `painel.html` | Painel dos noivos (com senha): convites, links, confirmações, lembretes, mural de recados e planilha |
| `presentes.html` | Lista de presentes dos convidados: itens para a casa (reserva) e cotas da lua de mel (Pix) |
| `admin-presentes.html` | Painel dos presentes (a mesma senha): itens, cotas, quem presenteou, Pix conferidos, configuração do Pix |
| `pix.js`, `presentes-comum.js` | Gerador do Pix copia e cola e partes comuns das duas páginas de presentes |
| `presentes-demo.js` | Só para o modo demonstração dos presentes (não é usado no site de verdade) |
| `aguarde.js` | Tela de "aguarde" das 4 páginas: aparece sozinha quando o site espera o banco de dados ou envia um arquivo (comprovante, foto) |
| `api/presentes.js`, `reservar.js`, `contribuir.js`, `gerenciar-presentes.js`, `imagem.js` | Funções da lista de presentes (vieram da BASE 2) |
| `api/fotos.js` | Busca fotos dos presentes no Google Imagens (só no painel, com senha) |
| `vercel.json` | Proteções do site: não aparece no Google, painéis não abrem dentro de outros sites |
| `.vercelignore` | Arquivos de trabalho que não sobem para o ar (este LEIA-ME e `previa.html`) |
| `api/convite.js` | Público. Diz ao convite de quem é o link e qual foi a resposta anterior |
| `api/confirmar.js` | Público. Grava a resposta do convidado |
| `api/painel.js` | Só com senha. Cria, edita e exclui convites e respostas e lista tudo |
| `lib/` | Conexão com o banco (`db.js`), senha (`auth.js`), regras do convite (`convites.js`, onde fica o prazo `PRAZO`) e dos presentes (`presentes.js`) |
| `logo-ap.png` | O logo A&P usado na lista de presença em Excel |
| `musica.mp4` | A música (só áudio AAC, 60 s, 978 KB, tocando em repetição; só baixa quando o convidado toca na estrela). Trocada em 09/12/2026; o `musica.mp3` antigo foi apagado do GitHub |
| `previa.html` e `previa.png` | A imagem que aparece ao compartilhar no WhatsApp |

## Como funciona a confirmação
1. No **painel**, vocês criam um convite para cada pessoa ou família, dizendo **até quantas pessoas** ele vale.
   - **O nome é opcional.** Sem ele, o convite chega sem personalização, e no painel aparece o nome de quem respondeu.
   - **O WhatsApp é opcional e não aparece no convite.** Ele só serve para o botão "Enviar no WhatsApp" abrir direto a conversa com aquela pessoa. Sem o número, o WhatsApp abre e vocês escolhem o contato.
   - Para cadastrar muita gente de uma vez, use **Colar lista**, com uma linha por convite: `Família Silva; 4; 11999998888`.
2. Cada convite ganha um **link próprio**, como `https://convite-casamento-alvaro-e-priscila.vercel.app/?c=K7M2QX9A`.
   - **Copiar link** copia o link.
   - **Enviar no WhatsApp** abre o WhatsApp com uma mensagem pronta.
3. O convidado abre o link e o convite já aparece com o nome dele.
   - Em **Confirmar presença**, ele escolhe se vai, quantas pessoas vão (até o limite do convite) e escreve o nome de cada uma, além de um recado opcional.
   - Até 05/02/2027, ele pode abrir de novo e mudar a resposta.
4. O link **sem código** não aceita confirmação. Ele pede ao convidado que use o link pessoal.
5. No painel, cada convite mostra **Aguardando**, **Vão 3 de 4** ou **Não vão**.
   - Os recados vão para a aba **Mural de recados**, que tem um botão para imprimir.
   - O botão **Lista de presença** baixa um Excel no mesmo modelo da BASE 2, com o logo A&P:
     - aba "Lista de presença": quem confirmou e, logo abaixo, quem vem junto, agrupados por família, com a coluna ☐ para marcar na entrada; pronta para imprimir em A4;
     - aba "Todos os convites": situação, nomes, recados, data da resposta e o link de cada convite.
6. Se alguém responder por outro meio, use **Editar → Resposta** para registrar.
   - O limite de um convite não pode ficar menor que o número de pessoas que já confirmaram. Para diminuir, ajuste antes a resposta.
7. **Lembretes:** em quem ainda está **Aguardando**, aparece o botão **Lembrar**. Ele abre o WhatsApp com uma mensagem de lembrete, com o prazo e o link, e o cartão passa a mostrar "Lembrete enviado em…".
   - No filtro **Aguardando**, a faixa do topo mostra quantos faltam e quantos dias restam até o prazo. O botão **Lembrar Fulano (1 de N)** vai passando de um em um por quem ainda não recebeu lembrete.

## Lista de presentes
- O botão **Lista de presentes** do convite abre `presentes.html`, levando junto o link pessoal do convidado.
  - **Para a casa:** o convidado reserva um item com o nome dele. Dois convidados não conseguem pegar o mesmo item, e ele pode desistir pelo mesmo celular.
  - **Lua de mel e cotas:** o convidado escolhe um valor e recebe o **Pix copia e cola e o QR code** já com o valor. Cada Pix leva um código `AP…`, para vocês conferirem no extrato.
- No painel, o botão **Presentes** (ou `admin-presentes.html`) usa a mesma senha. Lá vocês:
  - cadastram, editam e excluem itens e cotas, com foto;
  - veem quem escolheu cada presente;
  - marcam os Pix como **conferidos**;
  - baixam a **lista de agradecimentos** em Excel.
- **Antes de divulgar**, abra a aba **Pix e WhatsApp** do painel de presentes.
  1. **Envie a imagem do seu QR code Pix** (no app do banco: Pix → Receber / Meu QR code; tire um print) ou cole o seu "Pix copia e cola". O site lê a **chave**, o **nome** e a **cidade** e preenche tudo sozinho.
     - Use o QR **fixo** da sua chave. QR de cobrança única (dinâmico) não traz a chave, e o site avisa.
  2. Preencha o **WhatsApp do noivo**. Ele é **obrigatório**, porque é para lá que os convidados mandam o comprovante.
  3. Salve e faça o **Pix de teste de R$ 1,00**.

  Enquanto a chave não for salva, o botão do Pix fica desligado.
- **Todos os presentes podem ser dados por Pix.** A opção pode ser desligada na mesma aba.
  - Ao tocar num presente "para a casa", o convidado escolhe **Levar o presente** ou **Mandar por Pix**, com o valor do item já preenchido. O **nome é obrigatório** nos dois casos.
  - No Pix, aparecem o **QR code** e o **copia e cola** com o valor certo, caindo na sua conta.
  - Na tela do Pix aparece em destaque **"ENVIE O COMPROVANTE PARA OS NOIVOS"**. O convidado tem dois caminhos:
    - **anexar o print, a foto ou o PDF do comprovante** e tocar em "Enviar comprovante e concluir";
    - nos presentes "para a casa", tocar em **"Reservar o presente"** e mandar o comprovante depois, pelo WhatsApp (o botão já abre com a mensagem pronta) ou em "Minhas escolhas".
  - Nas cotas da lua de mel, o comprovante continua obrigatório para concluir.
  - Depois de concluir, aparece o botão **"Avisar o noivo no WhatsApp"**, com a mensagem pronta.
  - **Um presente em Pix fica reservado em nome do convidado, sem prazo.** Não existe mais a liberação automática em 3 horas. Só os noivos liberam, no painel, pelo botão **Liberar**.
    - Se o comprovante não chegar em **2 dias**, o painel de presentes mostra um **alerta vermelho** no topo e a etiqueta "sem comprovante há N dias" na reserva. Os noivos conferem o código no extrato e decidem: **Marcar como pago ✓** ou **Liberar**. O prazo do alerta fica em `DIAS_ALERTA`, no `admin-presentes.html`.
    - Quem fechou a tela antes de anexar pode voltar em "Minhas escolhas" e tocar em "Anexar o comprovante do Pix".
  - No painel, cada Pix tem o botão **📎 Ver comprovante**. Ele só abre com a senha, porque o comprovante tem dados do banco. Enquanto o comprovante não chega, aparece "reservado · comprovante pendente". Na lista de agradecimentos em Excel, aparece "comprovante ✓".
  - Os noivos também podem **Marcar como pago ✓** e **📎 Anexar comprovante** recebido por outro meio, como o WhatsApp.
  - **Um presente ou uma cota com Pix registrado não pode ser excluído.** Antes, libere cada Pix do presente ou exclua cada Pix da cota. Assim, o registro de quem pagou não some por engano.
- **Fotos automáticas dos presentes (Google Imagens):**
  - **✦ Fotos automáticas** coloca uma foto em todos os presentes que ainda estão sem foto.
  - Em **Editar**, o botão **Buscar no Google** mostra várias opções para escolher.
  - Ao salvar um presente novo sem foto, o site busca uma sozinho.
  - As fotos são guardadas no banco do site. Assim, não somem se a loja apagar a imagem original.
  - **Precisa de uma chave:** a API oficial de busca do Google está fechada para novos clientes e será desligada em 01/01/2027. Por isso o site usa o **Serper.dev**, que entrega os mesmos resultados do Google Imagens. Crie uma conta grátis em serper.dev (2.500 buscas grátis), copie a API key e cadastre no Vercel como `SERPER_API_KEY`.
- Na primeira abertura, o sistema cria uma lista inicial de exemplo (panelas, air fryer, passagens…). Editem à vontade.

## Nossa história e galeria (desligada, pronta para ligar)
A seção fica **escondida** enquanto estiver vazia. Para ligar, no `index.html`, procure `historia:` dentro do `CONVITE` e preencha:
- `texto`: um parágrafo curto;
- `marcos`: a linha do tempo, por exemplo `{ quando: "2018", titulo: "O primeiro encontro", texto: "…" }`;
- `fotos`: crie a pasta `fotos/` aqui e coloque as fotos em JPG, de até cerca de 1600 px e 300 KB cada. Por exemplo: `{ arquivo: "fotos/01.jpg", legenda: "…" }`.

Basta um dos três para a seção aparecer. Ela entra depois de "Presença", com fotos em arco que deslizam para o lado e abrem em tela cheia. Para ver como fica antes de ter as fotos, abra o convite com `?historia=exemplo`.

**Modo demonstração:** abrindo `index.html`, `painel.html`, `presentes.html` ou `admin-presentes.html` direto do computador, ou com `?demo=1`, tudo funciona com dados de exemplo e sem servidor. Nos presentes, a chave Pix da demonstração é falsa.

## Publicar (uma vez só)
> Use um banco e um projeto **novos**. **Não** use o banco nem o site da BASE 2.

1. **MongoDB Atlas** (gratuito):
   - crie um cluster M0;
   - em Database Access, crie um usuário e uma senha;
   - em Network Access, libere `0.0.0.0/0`;
   - copie a *connection string*.
2. **Vercel:**
   - crie um projeto novo com **esta pasta (`convite-final/`)**, sem framework e com o build padrão;
   - em Settings → Environment Variables, cadastre:
     - `MONGODB_URI` = a connection string;
     - `MONGODB_DB` = `alvaro-priscila` (opcional);
     - `ADMIN_SENHA` = a senha do painel. Escolha uma senha forte e passe só para os noivos.
     - `SERPER_API_KEY` = a chave do serper.dev, para as fotos automáticas dos presentes (opcional).
   - faça o deploy. O Vercel instala o `mongodb` sozinho, a partir do `package.json`.
3. Depois do deploy:
   - troque o `og:image` do `index.html` e do `presentes.html` pelo endereço completo, `https://SEU-SITE/previa.png`;
   - no painel de presentes, preencha a chave Pix e faça o Pix de teste;
   - abra `https://SEU-SITE/painel.html`, entre com a senha e crie os convites.

**Limite do Vercel gratuito:** são 12 funções por projeto. O site usa **9**: 3 da confirmação, 5 dos presentes e 1 das fotos.

## Histórico do convite final (no ar)
**08/12/2026, noite**
- "Ver o convite" desce a página deslizando, em vez de pular.
- Aviso **"Convidado não convida"** em três lugares: na seção Presença, na janela de confirmação e na mensagem de WhatsApp do painel. O texto mostra o limite de cada convite.
- "Levar o presente" conclui sem comprovante. No painel de presentes, os noivos podem marcar o Pix como pago e anexar comprovantes.

**09/12/2026: vistoria completa (foco no Pix, no QR code e no celular)**
- **Testes feitos:**
  - o código Pix confere com o exemplo oficial do Banco Central (CRC `1D3D`) e foi validado com chaves de CPF, CNPJ, celular, e-mail e aleatória e com valores de R$ 0,30 a R$ 50.000;
  - a leitura do QR code a partir do print do app do banco preenche a chave, o nome e a cidade;
  - o QR do Pix de teste é lido de volta igual ao código;
  - QR dinâmico e textos que não são Pix geram aviso claro;
  - convite, confirmação, presentes, Pix, comprovante, painel e painel de presentes foram testados num celular simulado (390 px, toque de dedo): sem rolagem lateral e sem erros.
- **Corrigido:**
  - na tela do Pix, o passo 4 ("print da tela do banco") se desmontava em palavras soltas no celular;
  - a demonstração gravava a chave de celular com parênteses (o Pix de teste saía inválido; o site de verdade já estava certo);
  - no iPhone, a caixa "cole o Pix copia e cola" dava zoom sozinha (letra menor que 16 px).
- **Novo:**
  - sem a liberação em 3 horas, com o botão **"Reservar o presente"** e o aviso **"ENVIE O COMPROVANTE PARA OS NOIVOS"**;
  - **tela de "aguarde"** (`aguarde.js`) em toda espera pelo banco de dados e em todo envio de arquivo, com a mensagem de cada caso ("Gerando o seu Pix…", "Enviando o comprovante…", "Criando o convite…"). Para ver na demonstração: acrescente `&lento=1`, por exemplo `presentes.html?demo=1&lento=1`;
  - **painel.html mais animado:** a entrada do cabeçalho, os totais que contam e pulsam quando mudam, a troca de abas e a abertura dos formulários deslizando, a onda dourada no toque dos botões, o convite recém-criado brilhando, o botão atualizar girando, o sino do lembrete balançando, o brilho no selo "Vão", o tremor na senha errada e o mural com bilhetes inclinados. Tudo some com "reduzir movimento".
- **Música nova:** `musica.mp4` (só áudio AAC, 60 s, 978 KB), enviada pelos noivos ao GitHub. O convite agora aponta para ela. Ela toca no Android e no iPhone e se repete ao terminar. Testada no celular simulado: toca após o toque na estrela e o botão pausa e retoma.
- **QR code sem o site externo:** o desenho e a leitura do QR vêm do jsDelivr. Se ele cair ou travar (limite de 8 s):
  - o convidado vê o aviso "O QR code não carregou agora", com orientação para usar o Pix copia e cola e um botão "Tentar de novo";
  - no painel de presentes, o "Testar Pix" e a leitura do print mostram aviso parecido. Os noivos podem colar o código ou digitar a chave.
  Testado com o jsDelivr bloqueado: os avisos aparecem e o QR volta quando o site responde de novo.
- **Visual das páginas de presentes:**
  - painel dos noivos: abas em pílula, todas visíveis e sem rolagem; números com rótulo numa linha; botões em grade no celular; Editar e Excluir com 40 px; cartões com faixa de estado (dourada = alguém escolheu, oliva = completo); barra de progresso da meta nas cotas; entrada animada ao trocar de aba;
  - lista dos convidados: as abas presas no topo abrem espaço para o botão de tema, que antes ficava por cima; os presentes surgem suavemente ao rolar; resposta visual ao toque.
- **Cópia da versão anterior:** antes de publicar estas mudanças, a versão que estava no ar foi guardada:
  - no GitHub, como etiqueta `versao-antes-2026-12-09` e ramo `backup/antes-2026-12-09`;
  - no arquivo `../backups/convite-no-ar-antes-2026-12-09.zip`.
  Para voltar a ela: no painel da Vercel, em Deployments, escolha o deploy anterior e use Promote/Rollback; ou restaure os arquivos a partir da etiqueta.
- **Pontos de atenção (não mudados):**
  - **nas cotas da lua de mel**, se o convidado pagar e não anexar o comprovante, nada fica registrado no painel; só o extrato mostra, pelo código `AP…`;
  - o QR code e o leitor de QR vêm de um site externo (jsDelivr). Se ele estiver fora do ar, o "Pix copia e cola" continua funcionando, mas o desenho do QR não aparece.

**10/12/2026: vistoria de entrega**
- **Testes:**
  - 86 testes das funções do servidor, com um banco de teste separado;
  - 92 testes no navegador, em celular de 390 px com toque e no computador;
  - 40 testes no site no ar, só leitura e demonstração, sem gravar nada no banco real;
  - tentativa de injetar código por nomes e recados nos quatro painéis: bloqueada.
  - O GitHub, esta pasta e o site no ar estavam idênticos.
- **Corrigido:**
  - no celular, os botões de tema e de música ficavam por cima da janela "Confirmar presença". Agora somem enquanto uma janela está aberta;
  - diminuir o limite de um convite que já respondeu deixava o painel com "Vão 4 de 2". Agora o painel recusa e explica;
  - excluir um presente ou uma cota com Pix apagava o registro de quem pagou e deixava o comprovante sobrando no banco. Agora a exclusão só acontece depois que cada Pix é liberado ou excluído;
  - Pix de presente sem comprovante: alerta no painel depois de 2 dias, sem liberar nada sozinho.

## Próximos passos
- **Site no ar:** https://convite-casamento-alvaro-e-priscila.vercel.app (GitHub ZaparoliDev/Convite-A-P, Vercel publica sozinho a cada envio). A prévia do WhatsApp já usa esse endereço.
- **Para atualizar o site:** edite esta pasta, copie para um clone do repositório, faça o commit e o push. O Vercel publica em cerca de 1 minuto.
- **Já feito no ar:** a chave Pix (celular), o nome e a cidade do recebedor e o WhatsApp do noivo estão preenchidos no painel de presentes. O código Pix gerado foi validado em 10/12/2026.
- **Pendente:**
  - o Pix de teste de R$ 1,00 num app de banco de verdade;
  - a chave do serper.dev, se quiserem as fotos automáticas e ela ainda não estiver no Vercel;
  - se quiserem, o texto, a linha do tempo e as fotos de "Nossa história".
- Antes de divulgar: confirmar e presentear de ponta a ponta em dois celulares (Android e iPhone).
