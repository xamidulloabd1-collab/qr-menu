"use client";

import { useState } from "react";
import { db } from "@/lib/storage/db";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, FileSpreadsheet, Download } from "lucide-react";
import { toast } from "sonner";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

export default function ReportsPage() {
  const [isLoading, setIsLoading] = useState(false);

  const generatePDF = async () => {
    setIsLoading(true);
    try {
      const orders = await db.orders.toArray();
      const doc = new jsPDF();
      
      doc.setFontSize(18);
      doc.text("QR Menu - Buyurtmalar Hisoboti", 14, 22);
      doc.setFontSize(11);
      doc.setTextColor(100);
      doc.text(`Sana: ${new Date().toLocaleDateString()}`, 14, 30);

      const tableData = orders.map(o => [
        o.orderNumber,
        o.tableId || '-',
        o.items.length + " ta taom",
        o.totalAmount.toLocaleString() + " so'm",
        o.status
      ]);

      autoTable(doc, {
        head: [['Buyurtma №', 'Stol', 'Tarkibi', 'Summa', 'Holat']],
        body: tableData,
        startY: 40,
        styles: { fontSize: 10 },
        headStyles: { fillColor: [16, 185, 129] },
      });

      doc.save(`hisobot-${Date.now()}.pdf`);
      toast.success("PDF hisobot yuklab olindi");
    } catch (error) {
      toast.error("PDF yaratishda xatolik");
    } finally {
      setIsLoading(false);
    }
  };

  const generateExcel = async () => {
    setIsLoading(true);
    try {
      const orders = await db.orders.toArray();
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Buyurtmalar');

      worksheet.columns = [
        { header: 'Buyurtma №', key: 'orderNumber', width: 15 },
        { header: 'Stol', key: 'tableId', width: 10 },
        { header: 'Jami (so\'m)', key: 'totalAmount', width: 15 },
        { header: 'Holat', key: 'status', width: 15 },
        { header: 'Sana', key: 'date', width: 20 },
      ];

      orders.forEach(o => {
        worksheet.addRow({
          orderNumber: o.orderNumber,
          tableId: o.tableId || '-',
          totalAmount: o.totalAmount,
          status: o.status,
          date: new Date(o.createdAt).toLocaleString()
        });
      });

      worksheet.getRow(1).font = { bold: true };

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      saveAs(blob, `hisobot-${Date.now()}.xlsx`);
      toast.success("Excel hisobot yuklab olindi");
    } catch (error) {
      toast.error("Excel yaratishda xatolik");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Hisobotlar</h1>
        <p className="text-muted-foreground">Ma'lumotlarni PDF va Excel formatida yuklab oling.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-red-500" /> PDF Hisobot
            </CardTitle>
            <CardDescription>Buyurtmalar ro'yxatini PDF formatida yuklab oling.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={generatePDF} disabled={isLoading} className="w-full" variant="outline">
              <Download className="w-4 h-4 mr-2" /> PDF yuklab olish
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-green-500" /> Excel Hisobot
            </CardTitle>
            <CardDescription>Ma'lumotlarni Excel (XLSX) jadvalida yuklab oling.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={generateExcel} disabled={isLoading} className="w-full" variant="outline">
              <Download className="w-4 h-4 mr-2" /> Excel yuklab olish
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
