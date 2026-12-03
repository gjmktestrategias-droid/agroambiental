# AgroAmbiental v1.2

Protótipo de inspeção ambiental para uma fazenda produtora de café. Projeto piloto: as etapas 02 (gestão ambiental ampliada), 03 (SST) e 04 (banco de dados e usuários) estão suspensas até validação em campo.

## Teste local

Abra `index.html` no navegador ou execute, na pasta do projeto:

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Acesse `http://127.0.0.1:8080`. Teste identificação, checklist, não conformidade, fotografia, ação corretiva, histórico, CSV, impressão em PDF, backup JSON e restauração. Sem a API (teste local), o app funciona só com o armazenamento do navegador e o rodapé indica "aguardando envio".

## Implantação piloto

O front é estático (HTML, CSS e JavaScript autocontidos). Desde a v1.2 há uma API de sincronização em `server/` (Node 22+, SQLite nativo, sem `npm install`), exposta pelo Nginx em `/api/` — veja `deploy/` (systemd, timer de backup e Nginx de referência). Publique somente `index.html` em um diretório dedicado do Nginx; use um domínio/subdomínio próprio, HTTPS e autenticação de acesso no proxy. Leia `CLAUDE.md` antes de alterar a VPS. Não exponha `.git`, documentação ou backups pela raiz web. Nenhuma configuração da VPS foi executada neste pacote.

## Limitações

As inspeções salvas (com fotos e plano de ação) são guardadas no navegador e sincronizadas com o servidor, aparecendo em todos os aparelhos. O rascunho em andamento fica só no aparelho. Se dois aparelhos editarem a mesma inspeção, vale a última gravação. Sem internet, o app salva no aparelho e envia depois, mas não abre do zero sem conexão. Não há cadastro de usuários (login único). O backup JSON inclui fotos; CSV não inclui imagens. Restaurar um backup soma as inspeções dele às do servidor. O banco do servidor tem backup diário de 30 dias em `/var/lib/agroambiental/backups/`. Proteja os backups e não os versione. O checklist não substitui avaliação de conformidade legal.
