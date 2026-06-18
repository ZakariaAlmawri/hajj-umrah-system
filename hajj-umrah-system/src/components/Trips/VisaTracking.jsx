import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileText, Eye, Download, Plus, Search, Filter, Edit } from 'lucide-react';
import apiService from '../../utils/api';
import { toast } from 'sonner';

import VisaFormDialog from './VisaFormDialog';
import VisaDetailsDialog from './VisaDetailsDialog';


const VisaTracking = () => {
  const [visas, setVisas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    customer_name: '',
    passport_number: '',
    visa_type: '',
    status: '',
  });

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedVisa, setSelectedVisa] = useState(null);

  const fetchVisas = async () => {
    try {
      setLoading(true);
      const response = await apiService.getVisas(filters);
      const visasData = Array.isArray(response.visas) ? response.visas : [];
      setVisas(visasData);
    } catch (error) {
      toast.error('خطأ في جلب البيانات: ' + error.message);
      setVisas([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVisas();
  }, []);

  const applyFilters = () => fetchVisas();

  const resetFilters = () => {
    setFilters({ customer_name: '', passport_number: '', visa_type: '', status: '' });
    setTimeout(fetchVisas, 0);
  };
  
  const handleAddNew = () => {
    setSelectedVisa(null);
    setIsFormOpen(true);
  };

  const handleEdit = (visa) => {
    setSelectedVisa(visa);
    setIsFormOpen(true);
  };

  const handleViewDetails = (visa) => {
    setSelectedVisa(visa);
    setIsDetailsOpen(true);
  };

  const handleSaveVisa = async (formData) => {
    if (selectedVisa) {
      await apiService.updateVisa(selectedVisa.id, formData);
      toast.success('تم تحديث التأشيرة بنجاح!');
    } else {
      await apiService.createVisa(formData);
      toast.success('تم إنشاء التأشيرة بنجاح!');
    }
    fetchVisas();
  };
  
  const handleDownloadVisaFile = (visa) => {
      if (!visa.document_path) {
          toast.error("لا يوجد ملف تأشيرة معتمدة للتحميل.");
          return;
      }
      const fileName = visa.document_path.split(/[\\/]/).pop();
      const downloadUrl = `/uploads/visas/${fileName}`;
      window.open(downloadUrl, '_blank');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'expired': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };
  const getStatusText = (status) => {
    switch (status) {
      case 'approved': return 'معتمدة';
      case 'pending': return 'قيد المراجعة';
      case 'rejected': return 'مرفوضة';
      case 'expired': return 'منتهية الصلاحية';
      default: return status;
    }
  };
  const getVisaTypeText = (type) => (type === 'hajj' ? 'حج' : 'عمرة');

  return (
    <>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">متابعة التأشيرات</h1>
            <p className="text-gray-600">متابعة حالة تأشيرات الحج والعمرة</p>
          </div>
          <Button onClick={handleAddNew} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            <span>إضافة تأشيرة جديدة</span>
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              <span>البحث والتصفية</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
              <Input
                placeholder="اسم العميل"
                value={filters.customer_name}
                onChange={(e) => setFilters({ ...filters, customer_name: e.target.value })}
              />
              <Input
                placeholder="رقم الجواز"
                value={filters.passport_number}
                onChange={(e) => setFilters({ ...filters, passport_number: e.target.value })}
              />
              {/* --- التعديل الأول هنا --- */}
              <Select
                value={filters.visa_type}
                onValueChange={(value) => 
                  setFilters({ ...filters, visa_type: value === 'all' ? '' : value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="نوع التأشيرة" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع الأنواع</SelectItem>
                  <SelectItem value="hajj">حج</SelectItem>
                  <SelectItem value="umrah">عمرة</SelectItem>
                </SelectContent>
              </Select>
              {/* --- التعديل الثاني هنا --- */}
              <Select
                value={filters.status}
                onValueChange={(value) => 
                  setFilters({ ...filters, status: value === 'all' ? '' : value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="الحالة" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع الحالات</SelectItem>
                  <SelectItem value="pending">قيد المراجعة</SelectItem>
                  <SelectItem value="approved">معتمدة</SelectItem>
                  <SelectItem value="rejected">مرفوضة</SelectItem>
                  <SelectItem value="expired">منتهية الصلاحية</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button onClick={applyFilters} className="flex items-center gap-2">
                <Search className="h-4 w-4" />
                <span>بحث</span>
              </Button>
              <Button variant="outline" onClick={resetFilters}>إعادة تعيين</Button>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              <span>قائمة التأشيرات</span>
            </CardTitle>
            <CardDescription>جميع طلبات التأشيرات المقدمة</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (<div className="text-center py-8">جاري التحميل...</div>) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>اسم المتقدم</TableHead>
                    <TableHead>رقم الجواز</TableHead>
                    <TableHead>نوع التأشيرة</TableHead>
                    <TableHead>المجموعة</TableHead>
                    <TableHead>تاريخ التقديم</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead>الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visas.map((visa) => (
                    <TableRow key={visa.id}>
                      <TableCell className="font-medium">{visa.customer_name}</TableCell>
                      <TableCell>{visa.passport_number}</TableCell>
                      <TableCell>{getVisaTypeText(visa.visa_type)}</TableCell>
                      <TableCell>{visa.group_name || '-'}</TableCell>
                      <TableCell>{visa.submission_date}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(visa.status)}>
                          {getStatusText(visa.status)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                           <Button variant="outline" size="icon" title="عرض التفاصيل" onClick={() => handleViewDetails(visa)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="icon" title="تعديل" onClick={() => handleEdit(visa)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          {visa.status === 'approved' && (
                            <Button variant="outline" size="icon" title="تحميل التأشيرة" onClick={() => handleDownloadVisaFile(visa)}>
                              <Download className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {visas.length === 0 && !loading && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center">لا توجد بيانات لعرضها.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      {isFormOpen && (
        <VisaFormDialog
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          visa={selectedVisa}
          onSave={handleSaveVisa}
        />
      )}

      {isDetailsOpen && selectedVisa && (
        <VisaDetailsDialog
          isOpen={isDetailsOpen}
          onClose={() => setIsDetailsOpen(false)}
          visaId={selectedVisa.id}
          onUpdate={fetchVisas}
        />
      )}
    </>
  );
};

export default VisaTracking;