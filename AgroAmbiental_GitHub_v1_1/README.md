# AgroAmbiental v1.1

Protótipo de inspeção ambiental para uma fazenda produtora de café. Projeto piloto: as etapas 02 (gestão ambiental ampliada), 03 (SST) e 04 (banco de dados e usuários) estão suspensas até validação em campo.

## Teste local

Abra `index.html` no navegador ou execute, na pasta do projeto:

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Acesse `http://127.0.0.1:8080`. Teste identificação, checklist, não conformidade, fotografia, ação corretiva, histórico, CSV, impressão em PDF, backup JSON e restauração.

## Implantação piloto

O aplicativo é estático (HTML, CSS e JavaScript autocontidos), sem instalação de dependências. Publique somente `index.html` em um diretório dedicado do Nginx; use um domínio/subdomínio próprio, HTTPS e autenticação de acesso no proxy. Leia `CLAUDE.md` antes de alterar a VPS. Não exponha `.git`, documentação ou backups pela raiz web. Nenhuma configuração da VPS foi executada neste pacote.

## Limitações

Dados, histórico e fotos são armazenados no navegador, separados por dispositivo e origem (protocolo, domínio e porta). Não há sincronização, banco de dados remoto nem garantia de funcionamento offline após recarregar a página. O backup JSON inclui fotos; CSV não inclui imagens. Antes de migrar para o endereço definitivo, exporte um backup e restaure no novo endereço. Proteja os backups e não os versione. O checklist não substitui avaliação de conformidade legal.
