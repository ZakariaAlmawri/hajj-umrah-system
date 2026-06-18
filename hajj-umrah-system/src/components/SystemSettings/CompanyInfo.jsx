import { useState, useEffect, useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Building2, Save, Upload } from 'lucide-react'
import apiService from '../../utils/api'
import { toast } from 'sonner'

const CompanyInfo = () => {
  const [companyData, setCompanyData] = useState({
    name: '',
    address: '',
    phone: '',
    email: '',
    commercial_register: '',
    tax_number: '',
    website: '',
    description: '',
    logo_url: ''
  })
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const fetchCompanyInfo = async () => {
      try {
        const data = await apiService.getCompanyInfo();
        if (data) {
          setCompanyData(prev => ({ ...prev, ...data }));
        }
      } catch (error) {
        toast.error('فشل في جلب معلومات الشركة');
      }
    };
    fetchCompanyInfo();
  }, []);

  const handleInputChange = (field, value) => {
    setCompanyData(prev => ({ ...prev, [field]: value }));
  }

  const handleSave = async () => {
    setLoading(true);
    try {
      await apiService.updateCompanyInfo(companyData);
      toast.success('تم حفظ معلومات الشركة بنجاح');
    } catch (error) {
      toast.error('فشل في حفظ البيانات: ' + error.message);
    } finally {
      setLoading(false);
    }
  }

  const handleLogoUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('logo', file);

    setLoading(true);
    try {
      const result = await apiService.uploadCompanyLogo(formData);
      setCompanyData(prev => ({ ...prev, logo_url: result.logo_url }));
      toast.success('تم رفع الشعار بنجاح');
    } catch (error) {
      toast.error('فشل في رفع الشعار: ' + error.message);
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">معلومات الشركة</h1>
          <p className="text-gray-600">إدارة وتحديث بيانات الشركة الأساسية</p>
        </div>
        <Button onClick={handleSave} disabled={loading} className="flex items-center space-x-2 space-x-reverse">
          <Save className="h-4 w-4" />
          <span>{loading ? 'جاري الحفظ...' : 'حفظ التغييرات'}</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 space-x-reverse">
              <Building2 className="h-5 w-5" />
              <span>شعار الشركة</span>
            </CardTitle>
            <CardDescription>رفع وإدارة شعار الشركة</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg overflow-hidden">
              {companyData.logo_url ? (
                <img src={`${companyData.logo_url}?t=${new Date().getTime()}`} alt="شعار الشركة" className="h-full w-full object-contain" />
              ) : (
                <div className="text-center text-gray-400">
                  <Building2 className="mx-auto h-12 w-12" />
                  <p className="mt-2 text-sm">شعار الشركة</p>
                </div>
              )}
            </div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleLogoUpload}
              className="hidden"
              accept="image/*"
            />
            <Button variant="outline" disabled={loading} onClick={() => fileInputRef.current.click()} className="w-full flex items-center space-x-2 space-x-reverse">
              <Upload className="h-4 w-4" />
              <span>{loading ? 'جاري الرفع...' : 'رفع شعار جديد'}</span>
            </Button>
          </CardContent>
        </Card>

        <div className="lg:col-span-2 space-y-6">
          <Card>
             <CardHeader>
              <CardTitle>المعلومات الأساسية</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="companyName">اسم الشركة</Label>
                  <Input id="companyName" value={companyData.name} onChange={(e) => handleInputChange('name', e.target.value)} disabled={loading} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="commercialRegister">السجل التجاري</Label>
                  <Input id="commercialRegister" value={companyData.commercial_register} onChange={(e) => handleInputChange('commercial_register', e.target.value)} disabled={loading} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="taxNumber">الرقم الضريبي</Label>
                  <Input id="taxNumber" value={companyData.tax_number} onChange={(e) => handleInputChange('tax_number', e.target.value)} disabled={loading} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="website">الموقع الإلكتروني</Label>
                  <Input id="website" value={companyData.website} onChange={(e) => handleInputChange('website', e.target.value)} disabled={loading} />
                </div>
              </div>
              <div className="space-y-2">
                  <Label htmlFor="address">العنوان</Label>
                  <Textarea id="address" value={companyData.address} onChange={(e) => handleInputChange('address', e.target.value)} rows={2} disabled={loading} />
              </div>
               <div className="space-y-2">
                <Label htmlFor="description">وصف الشركة</Label>
                <Textarea id="description" value={companyData.description} onChange={(e) => handleInputChange('description', e.target.value)} rows={3} disabled={loading} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>معلومات التواصل</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">رقم الهاتف</Label>
                  <Input id="phone" value={companyData.phone} onChange={(e) => handleInputChange('phone', e.target.value)} disabled={loading} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">البريد الإلكتروني</Label>
                  <Input id="email" type="email" value={companyData.email} onChange={(e) => handleInputChange('email', e.target.value)} disabled={loading} />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default CompanyInfo