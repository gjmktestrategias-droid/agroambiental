# Histórico de versões

## 1.2
- Sincronização das inspeções salvas entre aparelhos (decisão do dono em 03/12/2026, antecipando parte da etapa 04).
- API própria (`server/server.mjs`, Node 22 + SQLite nativo, sem dependências) atrás do Nginx em `/api/`, com o mesmo HTTPS e a mesma senha.
- Sem internet o app continua salvando no aparelho e envia quando a conexão volta; o rodapé mostra o estado.
- Só a inspeção **salva** sincroniza; o rascunho em andamento fica no aparelho. Mesma inspeção editada em dois aparelhos: vale a última gravação.
- Restaurar backup agora soma as inspeções do arquivo às do servidor, em vez de substituir.
- Dados de versões anteriores no aparelho sobem sozinhos na primeira abertura.
- Backup diário do banco no servidor (30 dias). Interface, checklist, CSV, PDF e backup JSON inalterados; formato do backup continua `agroambiental-v11`.
- Sem cadastro de usuários: login único no Nginx.

## 1.1
- Protótipo estático com checklist ambiental, indicadores, evidências fotográficas, plano de ação, histórico, exportação CSV, impressão e backup JSON.
- Documentação para implantação piloto. Sem novos módulos ou banco de dados.
