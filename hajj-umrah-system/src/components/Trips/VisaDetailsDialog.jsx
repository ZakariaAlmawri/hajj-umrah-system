import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label'; // <-- [التصحيح هنا] تمت إضافة استيراد مكون Label
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Upload, Download, Paperclip, Clock, Info, User, FileText, Edit2 } from 'lucide-react';
import apiService from '../../utils/api';
import { toast } from 'sonner';


const VisaDetailsDialog = ({ visaId, isOpen, onClose, onUpdate }) => {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const [isStatusUpdateMode, setIsStatusUpdateMode] = useState(false);
  const [statusUpdateData, setStatusUpdateData] = useState({
    status: '',
    visa_number: '',
    change_reason: '',
  });
  const [isSavingStatus, setIsSavingStatus] = useState(false);
  
  const [approvedVisaFile, setApprovedVisaFile] = useState(null);

  const fetchDetails = async () => {
    if (!visaId) return;
    setLoading(true);
    setIsStatusUpdateMode(false); 
    try {
      const response = await apiService.getVisa(visaId);
      setDetails(response);
    } catch (error) {
      toast.error('فشل في جلب تفاصيل التأشيرة: ' + error.message);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchDetails();
    }
  }, [visaId, isOpen]);

  const handleStatusUpdateChange = (name, value) => {
    setStatusUpdateData(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveStatus = async () => {
    const { status, visa_number, change_reason } = statusUpdateData;

    if (!status) {
      toast.error('يرجى اختيار الحالة الجديدة.');
      return;
    }

    setIsSavingStatus(true);
    try {
      if (status === 'approved') {
        if (!visa_number || !approvedVisaFile) {
          toast.error('عند الموافقة، يجب إدخال رقم التأشيرة ورفع ملف التأشيرة.');
          setIsSavingStatus(false);
          return;
        }
        const formData = new FormData();
        formData.append('file', approvedVisaFile);
        formData.append('visa_number', visa_number);
        formData.append('change_reason', change_reason);
        await apiService.approveVisa(visaId, formData);

      } else {
        await apiService.updateVisaStatus(visaId, { status, change_reason });
      }

      toast.success('تم تحديث حالة التأشيرة بنجاح!');
      await fetchDetails();
      onUpdate();

    } catch (error) {
      toast.error('فشل تحديث الحالة: ' + error.message);
    } finally {
      setIsSavingStatus(false);
    }
  };

  const handleFileChange = (event) => setSelectedFile(event.target.files[0]);

  const handleFileUpload = async () => {
    if (!selectedFile) {
      toast.error('يرجى اختيار ملف أولاً.');
      return;
    }
    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('document_type', 'general');

    try {
      await apiService.uploadVisaDocument(visaId, formData);
      toast.success('تم رفع المستند بنجاح!');
      setSelectedFile(null);
      await fetchDetails();
      onUpdate();
    } catch (error) {
      toast.error('فشل رفع المستند: ' + error.message);
    } finally {
      setIsUploading(false);
    }
  };
  
   const handleDownload = (document) => {
    const downloadUrl = `/uploads/visas/${document.file_name}`;
    window.open(downloadUrl, '_blank');
  };

  if (loading || !details) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent><div className="p-8 text-center">جاري تحميل التفاصيل...</div></DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>تفاصيل التأشيرة: {details.customer_name}</DialogTitle>
          <DialogDescription>رقم الجواز: {details.passport_number}</DialogDescription>
        </DialogHeader>
        
        <Tabs defaultValue="details" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="details"><Info className="h-4 w-4 ml-2" />التفاصيل الأساسية</TabsTrigger>
            <TabsTrigger value="documents"><Paperclip className="h-4 w-4 ml-2" />المستندات</TabsTrigger>
            <TabsTrigger value="history"><Clock className="h-4 w-4 ml-2" />سجل التغييرات</TabsTrigger>
          </TabsList>
          
          <TabsContent value="details" className="mt-4">
            <div className="grid grid-cols-2 gap-4">
                <div><strong>العميل:</strong> {details.customer_name}</div>
                <div><strong>رقم الجواز:</strong> {details.passport_number}</div>
                <div><strong>نوع التأشيرة:</strong> {details.visa_type === 'hajj' ? 'حج' : 'عمرة'}</div>
                <div className="flex items-center gap-2">
                  <strong>الحالة:</strong> 
                  <Badge>{details.status}</Badge>
                  {details.status === 'pending' && !isStatusUpdateMode && (
                    <Button variant="outline" size="sm" onClick={() => setIsStatusUpdateMode(true)}>
                      <Edit2 className="h-4 w-4 ml-2" /> تغيير الحالة
                    </Button>
                  )}
                </div>
                <div><strong>تاريخ التقديم:</strong> {details.submission_date}</div>
                <div><strong>تاريخ الاعتماد:</strong> {details.approval_date || '-'}</div>
                <div><strong>رقم التأشيرة:</strong> {details.visa_number || '-'}</div>
                <div><strong>المجموعة:</strong> {details.group_name || '-'}</div>
                <div className="col-span-2"><strong>ملاحظات:</strong> {details.notes || '-'}</div>
            </div>

            {isStatusUpdateMode && (
              <div className="mt-6 p-4 border rounded-lg bg-gray-50">
                <h3 className="font-semibold mb-4">تحديث حالة التأشيرة</h3>
                <div className="space-y-4">
                  <Select onValueChange={(value) => handleStatusUpdateChange('status', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر الحالة الجديدة" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="approved">معتمدة (Approved)</SelectItem>
                      <SelectItem value="rejected">مرفوضة (Rejected)</SelectItem>
                    </SelectContent>
                  </Select>

                  {statusUpdateData.status === 'approved' && (
                    <div className="space-y-2">
                      <Label>رقم التأشيرة</Label>
                      <Input
                        placeholder="أدخل رقم التأشيرة"
                        onChange={(e) => handleStatusUpdateChange('visa_number', e.target.value)}
                      />
                      <Label>ملف التأشيرة المعتمدة</Label>
                      <Input
                        type="file"
                        onChange={(e) => setApprovedVisaFile(e.target.files[0])}
                      />
                    </div>
                  )}
                   {statusUpdateData.status === 'rejected' && (
                     <Textarea
                      placeholder="سبب الرفض (اختياري)"
                      onChange={(e) => handleStatusUpdateChange('change_reason', e.target.value)}
                    />
                   )}
                </div>
                <div className="flex justify-end gap-2 mt-4">
                  <Button variant="ghost" onClick={() => setIsStatusUpdateMode(false)}>إلغاء</Button>
                  <Button onClick={handleSaveStatus} disabled={isSavingStatus}>
                    {isSavingStatus ? 'جاري الحفظ...' : 'حفظ التغيير'}
                  </Button>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="documents" className="mt-4">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Input type="file" onChange={handleFileChange} className="flex-grow" />
                <Button onClick={handleFileUpload} disabled={!selectedFile || isUploading}>
                  <Upload className="h-4 w-4 ml-2" />
                  {isUploading ? 'جاري الرفع...' : 'رفع ملف'}
                </Button>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>اسم الملف</TableHead>
                    <TableHead>تاريخ الرفع</TableHead>
                    <TableHead>إجراء</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {details.documents && details.documents.map(doc => (
                    <TableRow key={doc.id}>
                      <TableCell>{doc.file_name}</TableCell>
                      <TableCell>{new Date(doc.uploaded_at).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Button variant="outline" size="sm" onClick={() => handleDownload(doc)}>
                          <Download className="h-4 w-4 ml-2" />
                          تحميل
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {(!details.documents || details.documents.length === 0) && (
                    <TableRow><TableCell colSpan="3" className="text-center">لا توجد مستندات مرفقة</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
          
          <TabsContent value="history" className="mt-4">
             <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead><User className="inline h-4 w-4" /> المستخدم</TableHead>
                    <TableHead><FileText className="inline h-4 w-4" /> الإجراء</TableHead>
                    <TableHead><Clock className="inline h-4 w-4" /> التاريخ</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {details.history && details.history.map(h => (
                    <TableRow key={h.id}>
                      <TableCell>{h.user_name || 'نظام'}</TableCell>
                      <TableCell>{h.change_reason}</TableCell>
                      <TableCell>{new Date(h.changed_at).toLocaleString()}</TableCell>
                    </TableRow>
                  ))}
                   {(!details.history || details.history.length === 0) && (
                    <TableRow><TableCell colSpan="3" className="text-center">لا يوجد سجل تغييرات</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
          </TabsContent>
        </Tabs>

      </DialogContent>
    </Dialog>
  );
};

export default VisaDetailsDialog;