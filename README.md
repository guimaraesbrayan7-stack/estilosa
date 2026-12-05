# Estilosa · Aluguéis — app de celular e notebook (grátis)

App: **https://guimaraesbrayan7-stack.github.io/estilosa/**

O app funciona como um aplicativo instalado no Android: tem ícone próprio, abre em tela cheia e aparece na lista de apps. No notebook ele abre pelo Chrome ou pelo Edge, com os mesmos dados.
- **Os dados e as fotos** ficam no repositório **privado** `guimaraesbrayan7-stack/estilosa-dados`, no arquivo `db.json` e na pasta `fotos/`.
- **Sem internet** dá para continuar usando. O que ela fizer fica guardado no aparelho e é enviado sozinho quando a internet voltar. Só foto nova precisa de internet.
- **Tudo grátis** e configurável só pelo celular.

## Como ligar (só pelo celular, uns 3 minutos)

1. **Ligar o site:** em `github.com/guimaraesbrayan7-stack/estilosa/settings/pages`, escolha Branch **main**, pasta **/(root)** e toque em **Save**.
2. **Criar a chave de acesso**, que deixa o app ler e gravar só no repositório de dados:
   - Abra `github.com/settings/personal-access-tokens/new` (Fine-grained token).
   - **Token name:** `app estilosa` · **Expiration:** **No expiration**
   - **Repository access:** **Only select repositories** → `estilosa-dados`
   - **Permissions > Repository permissions > Contents:** **Read and write**
   - **Generate token** e copie a chave (`github_pat_...`). Ela só aparece uma vez.
3. **Montar o link da sua mãe:**
   `https://guimaraesbrayan7-stack.github.io/estilosa/#gh=COLE_A_CHAVE_AQUI`
   Ao abrir esse link, o app guarda a chave sozinho e tira ela da barra de endereço.
4. **No celular dela:** mande o link no WhatsApp e peça para ela tocar (depois apague a mensagem). Em seguida, toque em **Instalar o app no celular**, no Início, ou em **⋮ > Instalar app**.
5. **No notebook:** abra o mesmo link no Chrome ou no Edge. Se quiser, use o ícone de instalar (⊕) na barra de endereço.

> Não mande a chave para ninguém além dela. Se vazar, apague a chave em `github.com/settings/personal-access-tokens`, crie outra e mande o link novo.

## Avisos no celular

Em **Mais > Avisos no celular**, cada aparelho liga os avisos e escolhe quais quer receber:
- **Conflito de datas**, na hora em que acontecer.
- **Bom dia (~8h)**: quem busca, devolve ou está atrasada hoje.
- **Véspera (~19h)**: quem busca e devolve amanhã.
- **Fechamento do mês**, no dia 1º.
- **Nova reserva de outro aparelho** (vem desligado).
- **Atualização do app**.

Quem manda os avisos é um robô do GitHub Actions no repositório `estilosa-dados` (`.github/workflows/avisos.yml`). Ele roda quando o app grava algo que pode gerar aviso (o commit vem marcado com `[avisar]`) e nos horários marcados. O GitHub pode atrasar os horários em alguns minutos.
No **iPhone**, os avisos só funcionam com o app colocado na Tela de Início (Safari > Compartilhar > Adicionar à Tela de Início).

## Catálogo para clientes

Página pública em **https://guimaraesbrayan7-stack.github.io/estilosa/catalogo/**. Ela mostra só as peças completas (com foto, nome e valor), deixa a cliente filtrar por cor e pela data da festa e tem o botão **Quero esse**, que abre o WhatsApp da loja. Nenhum dado de cliente aparece: das reservas, só saem as datas ocupadas, e cada devolução ganha +1 dia de folga para lavar.
No app: **Mais > Catálogo para clientes** monta o link (com data e cor, se quiser) e manda no WhatsApp. Ali também dá para esconder os preços.

Quem atualiza o catálogo é o robô do `estilosa-dados`. Para ele conseguir publicar aqui, crie uma chave e guarde como segredo:
1. Em `github.com/settings/personal-access-tokens/new`, crie uma chave chamada `robo catalogo`, com **No expiration**, **Only select repositories** → `estilosa` e **Contents: Read and write**. Copie a chave.
2. Em `github.com/guimaraesbrayan7-stack/estilosa-dados/settings/secrets/actions`, toque em **New repository secret**, use o nome `CATALOGO_TOKEN`, cole a chave e salve.

## Cópia de segurança semanal

Toda segunda de manhã, o robô salva `backups/estilosa-AAAA-MM-DD.xlsx` no `estilosa-dados` e guarda as 12 mais recentes. No app, fica em **Mais > Cópias semanais em Excel**.

## Publicar uma atualização do app

1. Mude `VERSAO` no `index.html` e o `v` do `versao.json` para o mesmo valor (ex.: `2026-12-10.1`), e escreva em `notas` o que mudou.
2. Quem estiver com o app aberto vê a faixa **"Atualização disponível"**.
3. Para avisar no celular também, atualize `avisos/atualizacao.json` no `estilosa-dados` com o mesmo `v` e um commit com `[avisar]` na mensagem.

## Bom saber

- **Cópia de segurança:** cada alteração vira uma versão no histórico do `estilosa-dados`. Pelo app também dá para baixar tudo em Excel, em **Mais > Baixar cópia em Excel**.
- Quando aparece **"sem internet · N"** no topo, são N alterações esperando para subir. Tocar nesse aviso força o envio. Se aparecer **"sem acesso"**, a chave foi apagada ou trocada: refaça o passo 3.
- Celular e notebook mexendo no **mesmo** aluguel ao mesmo tempo: vale o último que salvou.
- O app procura novidades sozinho a cada minuto e toda vez que é aberto.

---

## Alternativa: guardar os dados numa planilha do Google (precisa de computador)

Em **Mais > Conexão dos dados > Planilha do Google** o app também funciona com uma planilha. O servidor é o `apps-script/Code.gs`. O passo a passo está abaixo.

### Servidor no Google (uns 5 minutos, de preferência no computador)

1. Abra **script.google.com** e clique em **Novo projeto**. Apague o que estiver no editor, cole o conteúdo inteiro de `apps-script/Code.gs` e salve.
   - Também funciona colando em **Extensões > Apps Script** de uma planilha. No projeto avulso, o script cria sozinho a planilha **"Estilosa - Dados"**.
2. No topo, escolha a função **configurar** e clique em **Executar**.
   - O Google vai pedir autorização. Como o script é seu, aparece "O Google não verificou este app": clique em **Avançado > Acessar (não seguro)** e permita.
   - No **Registro de execução** aparecem a **senha do app** e o link da planilha. **Guarde a senha.**
   - A planilha ganha as abas **Peças, Aluguéis, Despesas e Config**, e o FU01 já vem cadastrado.
3. **Implantar > Nova implantação**. Na engrenagem, escolha **App da Web**.
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa** (os dados só saem com a senha)
   - Clique em **Implantar** e copie o **URL do app da Web**, que termina em `/exec`.

> No iPhone, o editor do Apps Script não foi feito para celular. Se não tiver computador, tente pelo Safari em **aA > Solicitar site para computador**.

> Se um dia mudar o `Code.gs`: **Implantar > Gerenciar implantações > lápis > Versão: Nova versão > Implantar**. O endereço e a senha continuam os mesmos.
> A senha fica em **Configurações do projeto > Propriedades do script > SENHA**.

### (o site já está publicado)

1. **Settings > Pages > Build and deployment**: Source **Deploy from a branch**, branch **main**, pasta **/(root)**. Clique em **Save**.
2. Em cerca de 1 minuto o app estará em **https://guimaraesbrayan7-stack.github.io/estilosa/**

O código é público, mas não tem dado nenhum nem senha nele.

### Link com a planilha

Monte este link trocando as duas partes:

```
https://guimaraesbrayan7-stack.github.io/estilosa/#u=URL_DO_APP_DA_WEB&k=SENHA
```

Exemplo: `https://guimaraesbrayan7-stack.github.io/estilosa/#u=https://script.google.com/macros/s/AKfy.../exec&k=3f9c...`

Ao abrir esse link, o app guarda a conexão sozinho e tira a senha da barra de endereço. Também dá para conectar pela tela **"Conectar à planilha"**, colando o endereço e a senha.

