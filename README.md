# Quadro de Missões de Aedrim

Quadro de missões para o RPG de Aedrim, com um site para exibir as missões disponíveis a qualquer tempo durante o jogo.

Site estático em HTML, CSS e JavaScript puro, sem build nem dependências. O site no ar é a branch `main`, pelo GitHub Pages. As mudanças entram primeiro na `desenvolvimento`.

## Arquivos

```
index.html         Página
css/style.css      Visual do quadro, dos papéis e da leitura de perto
js/app.js          Monta os papéis a partir dos dados e ajusta o tamanho das letras
js/audio.js        Músicas, som do papel e volume
js/entrada.js      Portas da taverna e controle de som
data/missoes.js    As missões (é o único arquivo que muda no dia a dia)
musicas/           Músicas do site: toca qualquer áudio que estiver aqui
data/musicas.json  Lista das músicas, preenchida sozinha pelo GitHub Pages
img/cartazes/      Ilustrações dos cartazes de caçada e procurado
img/               Quadro, papel, selo, marca d'água do emblema e imagens da entrada
```

## Entrada, som e o quadro de tempo livre

A abertura com as portas e as regras de volume seguem o [quadro de missões de tempo livre](https://keurachan.github.io/quadroMissoesRevival/), e a placa de madeira no quadro leva até ele.

- **Para mudar as músicas, mude os arquivos da pasta `musicas/`:** pode incluir, apagar, trocar e renomear, com qualquer nome. Vale MP3, OGG, M4A e WAV, soltos na pasta, sem subpastas. Não há lista para editar: o GitHub Pages monta `data/musicas.json` a cada publicação da `main`.
- Para enviar, há dois caminhos: commit e push da pasta `musicas/` no computador, ou [arrastar os arquivos na página do GitHub](https://github.com/KeuraChan/quadro-missoes-aedrim/upload/desenvolvimento/musicas), que aceita até 25 MB por arquivo. O editor de missões não envia músicas.
- Por isso o repositório não pode ter o arquivo `.nojekyll`, que desliga essa montagem. Se a lista falhar, o site pergunta os nomes à API do GitHub.
- O volume começa em 35% e fica salvo no navegador com a mesma chave do outro site, então vale nos dois. O som do papel toca a 63% do volume da música.

## Formato das missões

`data/missoes.js` contém `window.MISSOES = [ ... ];`, em UTF-8. O que está entre o primeiro `[` depois do `=` e o último `]` é JSON puro: aspas duplas e sem vírgula sobrando. A ordem da lista é a ordem dos papéis: os últimos ficam por cima.

| Campo | Tipo | O que é |
|---|---|---|
| `id` | texto | Único e fixo. Letras minúsculas, números e hífen |
| `tipo` | texto | `contrato`, `cacada`, `procurado` ou `fragmento` |
| `titulo` | texto | Nome do alvo nos cartazes. Opcional no contrato, ignorado no fragmento |
| `texto` | texto | Descrição, com quebras de linha se quiser (`\n`). No procurado, algo como "Vivo ou morto" |
| `contato` | texto | Com quem falar, sem o "Falar com" (o site escreve). No fragmento é a assinatura |
| `recompensas` | lista de textos | Uma por linha: ouro ou qualquer objeto, como "5000 po" ou "Uma espada élfica" |
| `imagem` | texto | Caminho a partir da raiz, como `img/cartazes/tigre.png`. Só nos cartazes; vazio mostra "?" |
| `selo` | true/false | Selo de cera no pé do papel. Ignorado no fragmento |
| `x`, `y` | número 0 a 100 | Centro do papel, em % da largura e da altura da área de madeira |
| `tamanho` | número | Escala do papel. 1 é o normal; aceita de 0.5 a 2 |
| `giro` | número | Inclinação em graus. Positivo gira no sentido do relógio |
| `oculta` | true/false | Opcional. `true` tira a missão do quadro sem apagar. Sem o campo, ela aparece |

Campos opcionais podem vir vazios (`""`, `[]`) ou faltar. `id`, `tipo`, `x` e `y` são obrigatórios.

Uma missão oculta some da página, mas continua escrita em `data/missoes.js`, que é público.

### Medidas, para desenhar uma prévia

- Imagem `img/quadro.jpg`: 2560 × 1440. A área de madeira vai de (186, 60) até (2368, 1375).
- Largura do papel com `tamanho` 1, em % da largura da área: contrato 15.3, cartazes 12, fragmento 16.
- Altura ÷ largura: contrato e cartazes 1.426, fragmento 0.38.

### Ilustrações

PNG, JPG ou WebP em `img/cartazes/`, com nome em minúsculas, sem espaço nem acento. A imagem é misturada ao papel, então fundo branco some. O ideal é um desenho em pé ou quadrado, com cerca de 600 px ou mais de largura.
