
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const exportToCsv = (filename: string, rows: object[]) => {
    if (!rows || !rows.length) return;
    const separator = ',';
    const keys = Object.keys(rows[0]);
    const csvContent =
        keys.join(separator) +
        '\n' +
        rows.map(row => {
            return keys.map(k => {
                let cell = row[k] === null || row[k] === undefined ? '' : row[k];
                cell = cell instanceof Date
                    ? cell.toLocaleString()
                    : cell.toString().replace(/"/g, '""');
                if (cell.search(/("|,|\n)/g) >= 0) {
                    cell = `"${cell}"`;
                }
                return cell;
            }).join(separator);
        }).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
};

export const exportToPdf = (filename: string, title: string, headers: string[], rows: (string | number)[][]) => {
    const doc = new jsPDF();
    
    // Header - Company Name
    doc.setFontSize(14);
    doc.setTextColor(79, 70, 229); // Indigo 600
    doc.text("ALPHA DIGITRONIX SOLUTIONS", 14, 15);

    // Title
    doc.setFontSize(20);
    doc.setTextColor(31, 41, 55); // Gray 800
    doc.text(title, 14, 28);

    // Info
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Report generated: ${new Date().toLocaleString()}`, 14, 35);

    autoTable(doc, {
        startY: 40,
        head: [headers],
        body: rows,
        theme: 'striped',
        headStyles: { fillColor: [79, 70, 229] }, // Indigo 600
        styles: { fontSize: 9 }
    });

    doc.save(filename);
};