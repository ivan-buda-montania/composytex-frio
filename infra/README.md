# Infraestructura de frio.composytex.com

Todo vive en la cuenta de Montania (508587295478), región `us-east-1`, como CloudFormation (con la
transformación de SAM para la API), igual que el sitio principal. No modifica nada de composytex.com:
solo agrega registros con nombres bajo `frio.composytex.com` en su zona de Route 53.

```
visitante ── https://frio.composytex.com ── CloudFront (HTTP/2+3, HSTS, CSP) ── OAC ── S3 privado (build)
    │
    └─ formulario ── POST <ApiUrl>/registros ── API Gateway HTTP (CORS, throttling)
                                                   └─ Lambda ──┬─ DynamoDB: registros (correo, fecha, sección, consentimiento)
                                                               ├─ DynamoDB: límite por cliente (IP con hash, expira en 2 h)
                                                               └─ SES ── aviso a direccion@composytex.com
```

| Stack                    | Template              | Qué crea                                                                                                               |
| ------------------------ | --------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `composytex-frio-api`    | `api/template.yaml`   | API HTTP, Lambda (`api/src`, TypeScript), 2 tablas DynamoDB, identidades de SES y sus 3 registros DKIM                 |
| `composytex-frio-site`   | `site.yaml`           | Bucket S3, CloudFront con OAC, certificado ACM, políticas de caché y de encabezados, alias A/AAAA, presupuesto mensual |
| `composytex-frio-github` | `github-actions.yaml` | Rol de IAM para GitHub Actions por OIDC (Fase 4)                                                                       |

Todos los recursos llevan la etiqueta `Proyecto=composytex-frio` (etiqueta de stack, la pone `deploy.sh`).

## Desplegar

Con credenciales de administrador (perfil `montania`; `aws login --profile montania`). El script ignora el
`AWS_PROFILE` de la terminal; para usar otro perfil: `FRIO_ADMIN_PROFILE=<perfil>`.

```bash
infra/deploy.sh plan api      # crea un change set y muestra qué cambiaría; no toca nada
infra/deploy.sh apply api     # ejecuta ese mismo change set
infra/deploy.sh plan site     # la CSP toma la URL de la API del stack anterior
infra/deploy.sh apply site
infra/deploy.sh plan github   # rol de OIDC para GitHub Actions (usa los exports del stack del sitio)
infra/deploy.sh apply github
```

El stack `composytex-frio-github` importa `BucketName` y `DistributionId` del stack del sitio: mientras
exista, esos exports no se pueden cambiar ni borrar (hay que retirar primero el stack de GitHub).

Primera vez, además:

1. **SES:** al crear el stack de la API, SES manda un correo de verificación a direccion@composytex.com.
   Hay que abrir el enlace; mientras la cuenta esté en el sandbox de SES, sin eso no se envían avisos
   (los registros sí se guardan). El remitente `notificaciones@frio.composytex.com` se verifica solo con
   los registros DKIM.
2. **Etiqueta de costos:** activar `Proyecto` como etiqueta de asignación de costos (aparece hasta 24 h
   después de crear los recursos) para que el presupuesto la vea:
   `aws ce update-cost-allocation-tags-status --cost-allocation-tags-status TagKey=Proyecto,Status=Active --profile montania`
3. El presupuesto (US$10/mes) avisa a direccion@composytex.com al 80 % del gasto real y al 100 % del pronóstico.

## Cambiar algo

Edita el template, `plan`, revisa la tabla y `apply`. Si una actualización falla, CloudFormation regresa
el stack solo a su estado anterior. Para deshacer un cambio que sí se aplicó: revierte el commit del
template y vuelve a hacer `plan` y `apply`.

Si cambia el `<script>` en línea de `index.html`, cambia su hash: `npm run build` lo imprime, va en
`InlineScriptHash` de `site.yaml` y `tests/unit/csp.test.ts` falla mientras no coincidan.

## Retirar todo

```bash
aws cloudformation delete-stack --stack-name composytex-frio-github --profile montania --region us-east-1
aws cloudformation delete-stack --stack-name composytex-frio-site --profile montania --region us-east-1
aws cloudformation delete-stack --stack-name composytex-frio-api --profile montania --region us-east-1
```

Borra el rol de GitHub, la distribución, los registros DNS, el certificado, el presupuesto, la API, la Lambda y SES. **Se
quedan a propósito** (`DeletionPolicy: Retain`): el bucket del sitio (vacíalo y bórralo a mano) y la tabla
de registros, que tiene datos personales y protección contra borrado (exporta lo que se necesite antes de
quitarle la protección y borrarla). Revisa en la zona que no quede el CNAME de validación del certificado
(`_<hash>.frio.composytex.com`).

## Costo

Con el tráfico de un piloto, menos de US$1 al mes: CloudFront y Lambda quedan dentro de su capa gratuita
permanente; S3, DynamoDB (bajo demanda), API Gateway (US$1 por millón de solicitudes), SES (US$0.10 por
1 000 correos) y CloudWatch Logs cuestan centavos; el certificado, los alias a CloudFront y el
presupuesto no cuestan; la zona de Route 53 ya existía. El throttling de la API (2 solicitudes/s, ráfaga
de 5) acota el gasto si alguien abusa del formulario.
