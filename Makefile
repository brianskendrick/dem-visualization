PY     := python3
PORT   := 8000
SERVER := http.server

.DEFAULT_GOAL := dev_server

.PHONY: start_server dev_server open
start_server:
	$(PY) -m $(SERVER) $(PORT) &

dev_server:
	npx http-server -c-1 -p $(PORT)

open:
	( ungoogled-chromium --incognito "http://localhost:8000/index.html" )

