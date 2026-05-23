import {
  Controller,
  Get,
  Header,
  Param,
  Req,
  Res,
  UnauthorizedException,
  UseGuards
} from "@nestjs/common";
import { SessionGuard } from "../auth/session.guard";
import { TransactionsService } from "./transactions.service";

function escapeHtml(value: string | null | undefined) {
  return (value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildReceiptHtml(receipt: Awaited<ReturnType<TransactionsService["getReceiptData"]>>) {
  const rows = [
    ["Transacción", receipt.transactionId],
    ["Tipo", receipt.type],
    ["Monto", `Q ${receipt.amount.toFixed(2)}`],
    ["Referencia", receipt.reference ?? "Sin referencia"],
    ["Referencia externa", receipt.externalReference ?? "N/A"],
    ["Cuenta origen", receipt.sourceAccount?.number ?? "N/A"],
    ["Titular origen", receipt.sourceAccount?.owner ?? "N/A"],
    ["Cuenta destino", receipt.destinationAccount?.number ?? "N/A"],
    ["Titular destino", receipt.destinationAccount?.owner ?? "N/A"],
    ["Estado", receipt.status],
    ["Fecha", new Date(receipt.createdAt).toLocaleString("es-GT")],
    ["Descripción", receipt.description ?? "Sin descripción"]
  ];

  const formattedRows = rows
    .map(
      ([label, value]) => `
        <tr>
          <th>${escapeHtml(label)}</th>
          <td>${escapeHtml(value)}</td>
        </tr>
      `
    )
    .join("");

  return `
    <!doctype html>
    <html lang="es">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Comprobante ${escapeHtml(receipt.transactionId)}</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            background: #f4f7f5;
            color: #173229;
            margin: 0;
            padding: 24px;
          }
          .receipt {
            max-width: 760px;
            margin: 0 auto;
            background: white;
            border: 1px solid #d5e2db;
            border-radius: 18px;
            padding: 28px;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            gap: 16px;
            margin-bottom: 24px;
          }
          .brand {
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.16em;
            color: #0a6a4f;
          }
          h1 {
            margin: 8px 0 0;
            font-size: 30px;
          }
          .status {
            padding: 10px 14px;
            background: #e7f4ee;
            color: #0a6a4f;
            border-radius: 999px;
            font-weight: bold;
          }
          table {
            width: 100%;
            border-collapse: collapse;
          }
          th,
          td {
            padding: 12px 8px;
            border-bottom: 1px solid #e6efea;
            text-align: left;
            vertical-align: top;
          }
          th {
            width: 35%;
            color: #547166;
            font-weight: 600;
          }
          .footer {
            margin-top: 24px;
            color: #547166;
            font-size: 14px;
          }
          @media print {
            body {
              background: white;
              padding: 0;
            }
            .receipt {
              border: none;
              border-radius: 0;
              max-width: none;
              padding: 0;
            }
          }
        </style>
      </head>
      <body>
        <main class="receipt">
          <section class="header">
            <div>
              <div class="brand">BankFlow</div>
              <h1>Comprobante de transacción</h1>
            </div>
            <div class="status">${escapeHtml(receipt.status)}</div>
          </section>
          <table>
            <tbody>${formattedRows}</tbody>
          </table>
          <p class="footer">
            Este comprobante confirma que la operación fue registrada correctamente en el sistema.
          </p>
        </main>
      </body>
    </html>
  `;
}

@Controller()
@UseGuards(SessionGuard)
export class TransactionStatusController {
  constructor(private readonly transactionsService: TransactionsService) {}

  private getRequestContext(request: { userId?: string; userRole?: string }) {
    if (!request.userId) {
      throw new UnauthorizedException("No autenticado.");
    }
    return { userId: request.userId, isAdmin: request.userRole === "ADMIN" };
  }

  @Get("transaction-status/:transactionId")
  findById(
    @Req() request: { userId?: string; userRole?: string },
    @Param("transactionId") transactionId: string
  ) {
    const { userId, isAdmin } = this.getRequestContext(request);
    return this.transactionsService.findStatusById(userId, transactionId, isAdmin);
  }

  @Get("transaction-status/reference/:reference")
  findByReference(
    @Req() request: { userId?: string; userRole?: string },
    @Param("reference") reference: string
  ) {
    const { userId, isAdmin } = this.getRequestContext(request);
    return this.transactionsService.findStatusByReference(userId, reference, isAdmin);
  }

  @Get("transactions/:transactionId/receipt")
  @Header("Content-Type", "text/html; charset=utf-8")
  async getReceipt(
    @Req() request: { userId?: string; userRole?: string },
    @Param("transactionId") transactionId: string,
    @Res() response: { send: (body: string) => void }
  ) {
    const { userId, isAdmin } = this.getRequestContext(request);
    const receipt = await this.transactionsService.getReceiptData(userId, transactionId, isAdmin);
    response.send(buildReceiptHtml(receipt));
  }
}
