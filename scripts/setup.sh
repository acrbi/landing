#!/bin/bash
# LeadFlow — Script de configuración inicial

set -e

GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${CYAN}"
echo "  _               _ ___ _             "
echo " | |    ___  __ _|  __| |_____ __ __  "
echo " | |__ / -_)/ _\` | |  | / _ \ V  V /  "
echo " |____|_\___|\__,_|_|  |_\___/\_/\_/   "
echo -e "${NC}"
echo -e "${GREEN}Sistema CRM de Captura y Gestión de Leads${NC}"
echo ""

# Check Docker
if ! command -v docker &> /dev/null; then
    echo -e "${YELLOW}⚠️  Docker no está instalado. Visita https://docs.docker.com/get-docker/${NC}"
    exit 1
fi

if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo -e "${YELLOW}⚠️  Docker Compose no está instalado.${NC}"
    exit 1
fi

echo -e "✅ Docker detectado: $(docker --version)"
echo ""

# Setup .env
if [ ! -f .env ]; then
    cp .env.example .env
    echo -e "📋 Archivo .env creado desde .env.example"
fi

# Build & run
echo -e "${CYAN}🔨 Construyendo contenedores...${NC}"
docker compose build --no-cache

echo -e "${CYAN}🚀 Iniciando servicios...${NC}"
docker compose up -d

echo ""
echo -e "${GREEN}✅ LeadFlow está corriendo!${NC}"
echo ""
echo -e "  🌐 Landing Page:  http://localhost"
echo -e "  📊 Panel CRM:     http://localhost → botón 'Panel CRM'"
echo -e "  🔌 API:           http://localhost/api/leads"
echo -e "  ❤️  Health:        http://localhost/health"
echo ""
echo -e "Comandos útiles:"
echo -e "  ${CYAN}docker compose logs -f${NC}        → Ver logs en tiempo real"
echo -e "  ${CYAN}docker compose down${NC}            → Detener servicios"
echo -e "  ${CYAN}docker compose restart${NC}         → Reiniciar servicios"
echo ""
