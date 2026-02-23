import React, { useRef, useState, useEffect } from 'react';
import { useReactToPrint } from 'react-to-print';
import { Printer, Download, Share2, Mail, Phone, MapPin, Globe, MessageSquare, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Bill } from '../types';
import { format } from 'date-fns';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface Props {
  billId: number;
}

export default function InvoicePreview({ billId }: Props) {
  const [bill, setBill] = useState<Bill | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const componentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`/api/bills/${billId}`)
      .then(res => res.json())
      .then(data => setBill(data));
  }, [billId]);

  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
  });

  const generatePDFBlob = async (): Promise<{ blob: Blob, fileName: string } | null> => {
    if (!componentRef.current || !bill) return null;
    
    const element = componentRef.current;
    const fileName = `Invoice_${bill.bill_number}.pdf`;
    
    try {
      // Create a hidden clone for capturing to avoid viewport clipping on mobile
      const clone = element.cloneNode(true) as HTMLDivElement;
      
      // Apply styles to the clone to ensure it renders at full size off-screen
      Object.assign(clone.style, {
        position: 'absolute',
        top: '-9999px',
        left: '0',
        width: '800px', // Fixed width for consistent PDF layout
        height: 'auto',
        padding: '40px',
        backgroundColor: 'white',
        zIndex: '-1'
      });
      
      document.body.appendChild(clone);

      // Wait a tiny bit for images/styles to settle in the clone
      await new Promise(resolve => setTimeout(resolve, 100));

      const canvas = await html2canvas(clone, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        width: 800,
        height: clone.scrollHeight,
        onclone: (clonedDoc) => {
          // Ensure the cloned element is visible for html2canvas
          const el = clonedDoc.body.querySelector('[style*="top: -9999px"]') as HTMLElement;
          if (el) el.style.top = '0';
        }
      });
      
      document.body.removeChild(clone);
      
      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
      
      return { blob: pdf.output('blob'), fileName };
    } catch (error) {
      console.error('Error generating PDF blob:', error);
      return null;
    }
  };

  const handleDownloadPDF = async () => {
    if (!bill) return;
    setShowConfirm(false);
    setDownloading(true);
    
    try {
      const result = await generatePDFBlob();
      if (result) {
        const url = URL.createObjectURL(result.blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = result.fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } else {
        alert('Failed to generate PDF. Please try printing instead.');
      }
    } catch (error) {
      console.error('Error downloading PDF:', error);
    } finally {
      setDownloading(false);
    }
  };

  const handleSharePDF = async () => {
    if (!bill) return;
    
    setSharing(true);
    try {
      const result = await generatePDFBlob();
      if (!result) throw new Error('Failed to generate PDF');

      const file = new File([result.blob], result.fileName, { type: 'application/pdf' });
      
      // Check if Web Share API is available and can share files
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `Invoice ${bill.bill_number}`,
          text: `Invoice for ${bill.customer_name}`
        });
      } else {
        // Fallback for browsers that don't support file sharing
        const url = URL.createObjectURL(result.blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = result.fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        alert('Direct sharing not supported. The PDF has been downloaded to your device.');
      }
    } catch (error) {
      console.error('Error sharing PDF:', error);
      alert('Could not share PDF. Please try downloading it instead.');
    } finally {
      setSharing(false);
    }
  };

  const shareToWhatsApp = () => {
    if (!bill) return;
    const viaText = bill.via_locations ? JSON.parse(bill.via_locations).join(', ') : '';
    const route = `${bill.pickup_location}${viaText ? ' via ' + viaText : ''} to ${bill.drop_location}`;
    
    const text = `*Shree Shyam Tours & Travels - Invoice*
-----------------------------------
*Invoice #:* ${bill.bill_number}
*Date:* ${format(new Date(bill.trip_date), 'dd MMM yyyy')}
*Customer:* ${bill.customer_name}
*Vehicle:* ${bill.vehicle_type} (${bill.vehicle_number})
*Route:* ${route}
*Total KM:* ${bill.total_km} KM
*Grand Total:* ₹${bill.total_amount.toLocaleString()}
-----------------------------------
Thank you for traveling with us!`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  if (!bill) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3 justify-end no-print">
        <button
          onClick={shareToWhatsApp}
          className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200"
        >
          <MessageSquare size={18} />
          WhatsApp
        </button>
        <button
          onClick={handleSharePDF}
          disabled={sharing}
          className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 disabled:opacity-50"
        >
          {sharing ? <Loader2 size={18} className="animate-spin" /> : <Share2 size={18} />}
          Share PDF
        </button>
        <button
          onClick={() => setShowConfirm(true)}
          disabled={downloading}
          className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 disabled:opacity-50"
        >
          {downloading ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
          Download PDF
        </button>
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 px-6 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold hover:bg-slate-50 transition-all shadow-sm"
        >
          <Printer size={18} />
          Print
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden max-w-4xl mx-auto">
        {/* Confirmation Dialog */}
        <AnimatePresence>
          {showConfirm && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-slate-200"
              >
                <h3 className="text-lg font-bold text-slate-900 mb-2">Download Invoice?</h3>
                <p className="text-slate-500 text-sm mb-6">Are you sure you want to download the PDF for invoice {bill.bill_number}?</p>
                <div className="flex gap-3">
                  <button 
                    onClick={() => setShowConfirm(false)}
                    className="flex-1 px-4 py-2 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleDownloadPDF}
                    className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors"
                  >
                    Download
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <div ref={componentRef} className="p-8 md:p-12 text-slate-800 bg-white min-h-[1000px]">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start gap-8 border-b-2 border-slate-100 pb-10 mb-10">
            <div>
              <div className="flex items-center gap-4 mb-6">
                <div className="relative">
                  <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center shadow-xl border border-slate-100 overflow-hidden p-2">
                    <div className="flex flex-col items-center justify-center leading-none font-black text-xl">
                      <span className="text-[#FF8A80]">SS</span>
                      <span className="text-[#0097A7]">TT</span>
                    </div>
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-white rounded-full shadow-md flex items-center justify-center text-xl">
                    🦚
                  </div>
                </div>
                <div>
                  <h1 className="text-4xl font-black tracking-tighter text-[#0097A7] uppercase">Shree Shyam</h1>
                  <p className="text-sm font-black text-[#FF8A80] tracking-[0.3em] uppercase">Tours & Travels</p>
                  <div className="mt-2 inline-block px-3 py-1 bg-[#0097A7] text-white text-[10px] font-bold rounded-full uppercase tracking-wider">
                    Turning Miles Into Memories
                  </div>
                </div>
              </div>
              <div className="space-y-1 text-sm text-slate-500 font-medium">
                <p className="flex items-center gap-2"><MapPin size={14} className="text-[#0097A7]" /> S-29, Basement, City Arcade, Nr. DSP Bungalow, Jamnagar</p>
                <p className="flex items-center gap-2"><Phone size={14} className="text-[#0097A7]" /> 63570 30102 | 63570 91294</p>
              </div>
            </div>
            
            <div className="text-right">
              <h2 className="text-5xl font-black text-slate-200 uppercase mb-4">Invoice</h2>
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-400 uppercase">Invoice Number</p>
                <p className="text-xl font-black text-slate-900">{bill.bill_number}</p>
                <p className="text-xs font-bold text-slate-400 uppercase mt-4">Date</p>
                <p className="text-sm font-bold text-slate-700">{format(new Date(bill.trip_date), 'MMMM dd, yyyy')}</p>
              </div>
            </div>
          </div>

          {/* Client & Trip Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12">
            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 border-b border-slate-100 pb-2">Billed To</h3>
              <p className="text-xl font-black text-slate-900 mb-1">{bill.customer_name}</p>
              <p className="text-sm font-bold text-slate-600 mb-2">{bill.customer_contact}</p>
              <p className="text-sm text-slate-500 leading-relaxed max-w-xs">{bill.customer_address}</p>
            </div>
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 border-b border-slate-200 pb-2">Trip Summary</h3>
              <div className="grid grid-cols-2 gap-y-4 gap-x-8">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Vehicle</p>
                  <p className="text-sm font-bold text-slate-800">{bill.vehicle_type}</p>
                  <p className="text-xs text-slate-500">{bill.vehicle_number}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Driver</p>
                  <p className="text-sm font-bold text-slate-800">{bill.driver_name}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Route</p>
                  <p className="text-sm font-bold text-slate-800">
                    {bill.pickup_location} 
                    {bill.via_locations && JSON.parse(bill.via_locations).map((via: string, i: number) => (
                      <React.Fragment key={i}>
                        <span className="text-indigo-400 mx-1">→</span>
                        {via}
                      </React.Fragment>
                    ))}
                    <span className="text-indigo-400 mx-1">→</span> 
                    {bill.drop_location}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="mb-12">
            <table className="w-full">
              <thead>
                <tr className="text-left border-b-2 border-slate-900">
                  <th className="py-4 text-xs font-black uppercase tracking-widest text-slate-400">Description</th>
                  <th className="py-4 text-xs font-black uppercase tracking-widest text-slate-400 text-center">Reading</th>
                  <th className="py-4 text-xs font-black uppercase tracking-widest text-slate-400 text-right">Rate</th>
                  <th className="py-4 text-xs font-black uppercase tracking-widest text-slate-400 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-6">
                    <p className="font-bold text-slate-900">Vehicle Rental Charges</p>
                    <p className="text-xs text-slate-500">Based on {Math.max(bill.total_km, bill.min_km)} KM (Min {bill.min_km} KM)</p>
                  </td>
                  <td className="py-6 text-center">
                    <p className="text-sm font-bold text-slate-700">{bill.start_km} - {bill.end_km}</p>
                    <p className="text-xs text-slate-400">{bill.total_km} KM Total</p>
                  </td>
                  <td className="py-6 text-right">
                    <p className="text-sm font-bold text-slate-700">₹{bill.rate_per_km}/KM</p>
                  </td>
                  <td className="py-6 text-right">
                    <p className="text-sm font-black text-slate-900">₹{(Math.max(bill.total_km, bill.min_km) * bill.rate_per_km).toLocaleString()}</p>
                  </td>
                </tr>
                {bill.driver_allowance > 0 && (
                  <tr>
                    <td className="py-4 font-bold text-slate-700">Driver Allowance (Batta)</td>
                    <td className="py-4"></td>
                    <td className="py-4"></td>
                    <td className="py-4 text-right font-bold text-slate-900">₹{bill.driver_allowance.toLocaleString()}</td>
                  </tr>
                )}
                {bill.toll_charges > 0 && (
                  <tr>
                    <td className="py-4 font-bold text-slate-700">Toll Charges</td>
                    <td className="py-4"></td>
                    <td className="py-4"></td>
                    <td className="py-4 text-right font-bold text-slate-900">₹{bill.toll_charges.toLocaleString()}</td>
                  </tr>
                )}
                {bill.parking_charges > 0 && (
                  <tr>
                    <td className="py-4 font-bold text-slate-700">Parking Charges</td>
                    <td className="py-4"></td>
                    <td className="py-4"></td>
                    <td className="py-4 text-right font-bold text-slate-900">₹{bill.parking_charges.toLocaleString()}</td>
                  </tr>
                )}
                {bill.state_tax > 0 && (
                  <tr>
                    <td className="py-4 font-bold text-slate-700">State Tax</td>
                    <td className="py-4"></td>
                    <td className="py-4"></td>
                    <td className="py-4 text-right font-bold text-slate-900">₹{bill.state_tax.toLocaleString()}</td>
                  </tr>
                )}
                {bill.other_charges > 0 && (
                  <tr>
                    <td className="py-4 font-bold text-slate-700">Other Charges</td>
                    <td className="py-4"></td>
                    <td className="py-4"></td>
                    <td className="py-4 text-right font-bold text-slate-900">₹{bill.other_charges.toLocaleString()}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Totals & Payment */}
          <div className="flex flex-col md:flex-row justify-between items-end gap-8 mb-20">
            <div className="flex flex-col items-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <div className="w-32 h-32 bg-white rounded-xl shadow-sm border border-slate-200 flex items-center justify-center overflow-hidden mb-3">
                <img 
                  src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=Payment%20for%20Invoice" 
                  alt="Payment QR Code" 
                  className="w-28 h-28"
                />
              </div>
              <p className="text-[10px] font-black text-slate-900 uppercase tracking-widest mb-1">Scan to Pay</p>
              <p className="text-[8px] text-slate-500 font-bold uppercase">Secure Digital Payment</p>
            </div>

            <div className="w-full md:w-64 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="font-bold text-slate-400 uppercase">Subtotal</span>
                <span className="font-bold text-slate-700">₹{bill.total_amount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="font-bold text-slate-400 uppercase">Tax (0%)</span>
                <span className="font-bold text-slate-700">₹0</span>
              </div>
              <div className="flex justify-between items-center pt-4 border-t-2 border-slate-900">
                <span className="text-xs font-black uppercase tracking-widest text-slate-900">Grand Total</span>
                <span className="text-2xl font-black text-indigo-600">₹{bill.total_amount.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-slate-100 pt-10 text-center">
            <p className="text-sm font-bold text-slate-900 mb-2">Thank you for traveling with Shree Shyam Tours & Travels!</p>
            <p className="text-xs text-slate-400 uppercase tracking-widest">This is a computer generated invoice and does not require a signature.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
