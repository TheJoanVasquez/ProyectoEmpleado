
<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

<p align="center">Sistema Backend para la Gestión de Recursos Humanos // Empleados</p>
<p align="center">
  <a href="https://www.npmjs.com/package/@nestjs/core" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
  <a href="https://www.npmjs.com/package/@nestjs/core" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
  <a href="https://www.npmjs.com/package/@nestjs/core" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/core.svg" alt="NPM Downloads" /></a>
</p>

---

## 📘 Descripción

Este proyecto es un sistema backend para gestionar empleados, acciones, historial y documentos dentro de un módulo ERP-RRHH.

Está construido con [NestJS](https://nestjs.com/) + [TypeORM](https://typeorm.io/) + [PostgreSQL](https://www.postgresql.org/), con validaciones robustas y estructura modular escalable.

---

## 📦 Requisitos

- Node.js 18+
- npm 9+
- PostgreSQL 13+
- Nest CLI (opcional): `npm install -g @nestjs/cli`

---

## ⚙️ Configuración del proyecto

### Clonar e instalar

```bash
git clone https://github.com/tuusuario/backend-hr-erp.git
cd backend-hr-erp
npm install
```

### Variables de entorno

Crear un archivo `.env` en la raíz del proyecto con el siguiente contenido:

```env
DB_HOST=db-erp-dev.cifwymie0wvv.us-east-1.rds.amazonaws.com
DB_PORT=5432
DB_USERNAME=erp_dev
DB_PASSWORD=mTHuSuPR4Tipqmy
DB_DATABASE=erp_db
```

---

## ▶️ Comandos para ejecutar el proyecto

```bash
# Modo desarrollo
npm run start

# Modo desarrollo con recarga automática
npm run start:dev

# Modo producción
npm run start:prod
```

---

## 🧪 Comandos para pruebas

```bash
# Pruebas unitarias
npm run test

# Pruebas Ingresar Empleado en Powershell
.\crear-empleado.ps1
```
---

## 🔌 Conexión a PostgreSQL (`typeorm.config.ts`)

```ts
export const typeOrmConfig: TypeOrmModuleOptions = {
  type: 'postgres',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT, 10),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  entities: [__dirname + '/../**/*.entity.{ts,js}'],
  synchronize: false,
  ssl: {
    rejectUnauthorized: false,
  },
};
```

---

## 📁 Estructura del proyecto

```
src/
├── app.module.ts
├── main.ts
├── config/
│   └── typeorm.config.ts
├── common/
│   ├── entities/
│   │   └── base.entity.ts
│   └── pipes/
│       └── parse-uuid.pipe.ts
├── employees/
│   ├── dto/
│   │   ├── create-employee.dto.ts
│   │   └── update-employee.dto.ts
│   ├── entities/
│   │   └── employee.entity.ts
│   ├── employees.controller.ts
│   ├── employees.service.ts
│   └── employees.module.ts
├── users/
│   ├── dto/
│   │   ├── create-user.dto.ts
│   │   └── update-user.dto.ts
│   ├── entities/
│   │   └── user.entity.ts
│   ├── users.controller.ts
│   ├── users.service.ts          crea logs + history
│   └── users.module.ts
├── logs/
│   ├── entities/
│   │   └── log.entity.ts
│   ├── logs.service.ts           centraliza bitácora
│   ├── logs.controller.ts        (opcional)
│   └── logs.module.ts
├── histories/
│   ├── entities/
│   │   └── history.entity.ts
│   ├── histories.service.ts      centraliza auditoría
│   ├── histories.controller.ts   (opcional)
│   └── histories.module.ts
├── actions/
│   ├── dto/
│   │   └── create-action.dto.ts
│   ├── entities/
│   │   └── action.entity.ts
│   ├── actions.controller.ts
│   ├── actions.service.ts        crea log + history + action-doc
│   └── actions.module.ts
├── action-documents/
│   ├── dto/
│   │   └── create-action-document.dto.ts
│   ├── entities/
│   │   └── action-document.entity.ts
│   ├── action-documents.service.ts      gestiona documentos de acciones
│   └── action-documents.module.ts
├── employee-records/
│   ├── dto/
│   │   └── create-employee-record.dto.ts
│   ├── entities/
│   │   └── employee-record.entity.ts
│   ├── employee-records.controller.ts
│   ├── employee-records.service.ts      crea log + history + record-doc
│   └── employee-records.module.ts
├── record-documents/
│   ├── dto/
│   │   └── create-record-document.dto.ts
│   ├── entities/
│   │   └── record-document.entity.ts
│   ├── record-documents.service.ts      gestiona documentos de expedientes
│   └── record-documents.module.ts

```

---

## 📚 Módulos del sistema

| Módulo              | Descripción                                                                 |
|---------------------|------------------------------------------------------------------------------|
| `employees`         | Registro y actualización de empleados por organización.                     |
| `users`             | Gestión de usuarios internos del sistema (actores de acciones).             |
| `actions`           | Registro de eventos importantes como promociones o sanciones.               |
| `action-documents`  | Documentos que respaldan acciones.                                          |
| `logs`              | Auditoría del sistema: acciones del usuario, módulo y contexto.             |
| `histories`         | Cambios históricos en registros: qué se cambió, antes y después.            |
| `employee-records`  | Vinculación de empleados con documentos o registros de gestión.              |
| `record-documents`  | Archivos asociados a expedientes o historial del colaborador.               |

---
// === README (resumen rápido) ===
Nuevos módulos agregados:
src/
├── payroll-types/
│   ├── dto/
│   │   ├── create-payroll-type.dto.ts
│   │   └── update-payroll-type.dto.ts
│   ├── entities/
│   │   └── payroll-type.entity.ts
│   ├── payroll-types.controller.ts
│   ├── payroll-types.service.ts
│   └── payroll-types.module.ts
│
├── payroll/
│   ├── dto/
│   │   ├── create-payroll-run.dto.ts
│   │   └── calc-request.dto.ts
│   ├── entities/
│   │   ├── payroll-run.entity.ts
│   │   └── payroll-line.entity.ts
│   ├── payroll.controller.ts
│   ├── payroll.service.ts
│   └── payroll.module.ts
│
├── deductions/
│   ├── dto/
│   │   ├── create-deduction-rule.dto.ts
│   │   └── activate-deduction.dto.ts
│   ├── entities/
│   │   ├── deduction-rule.entity.ts
│   │   └── active-deduction.entity.ts
│   ├── deductions.controller.ts
│   ├── deductions.service.ts
│   └── deductions.module.ts
│
├── payroll-reports/
│   ├── payroll-reports.controller.ts
│   ├── payroll-reports.service.ts
│   └── payroll-reports.module.ts
│
├── accounting/
│   ├── accounting.controller.ts
│   ├── accounting.service.ts
│   └── accounting.module.ts
│
└── payslips/
    ├── payslips.controller.ts
    ├── payslips.service.ts
    └── payslips.module.ts
```
```
1) payroll-types -> CRUD de tipos de planilla (semanal, quincenal, mensual) por org
2) payroll -> períodos/ejecuciones de nómina, cálculo, bloqueo al cerrar
3) deductions -> reglas configurables + deducciones activas por empleado (vigencias/topes)
4) payroll-reports-> reportes filtrables + exportación Excel/PDF (endpoints listos)
5) accounting -> validación de saldos y generación de archivo plano contable
6) payslips -> recibo individual (PDF) con control de acceso básico por rol/propietario

NOTAS IMPORTANTES:
- org_id es requerido en DTOs y se valida en endpoints.
- Sin cascade en relaciones TypeORM.
- LogsService / HistoriesService usados para auditar (si ya existen en tu app).
- Periodicidades válidas: WEEKLY | BIWEEKLY | MONTHLY.
- Estados de nómina: OPEN | CLOSED. Edición bloqueada cuando CLOSED.
- PDF/Excel: colocar librerías reales según preferencia (ej.: exceljs, pdfkit o pdfmake). Aquí quedan stubs.



| Tipo de cambio                    | Módulo                                | Archivo típico          | Descripción                    |
| --------------------------------- | ------------------------------------- | ----------------------- | ------------------------------ |
| Impuesto de renta                 | `Deductions`                          | `deductions.service.ts` | Cambiar tramos o fórmula       |
| Seguro social o cargas            | `Deductions`                          | `deductions.service.ts` | Ajustar porcentaje o base      |
| Incapacidades o días no laborados | `Payroll` / `Leaves`                  | `payroll.service.ts`    | Ajustar cálculo de días y pago |
| Extras o bonificaciones           | `Payroll`                             | `payroll.service.ts`    | Añadir lógica para pagos extra |
| Deducciones nuevas                | `Deductions`                          | `deductions.service.ts` | Crear nueva función o tipo     |
| Historial de cambios              | `Histories`                           | `histories.service.ts`  | Se invoca desde módulos        |
| Registros técnicos                | `Logs`                                | `logs.service.ts`       | Registrar acciones del sistema |
|   |


## 📝 Licencia

Este proyecto está bajo licencia Joan. © 2025 Backend HR Empleados
