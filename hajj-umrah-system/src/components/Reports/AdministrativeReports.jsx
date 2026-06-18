import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Users, MapPin, FileText, BarChart3, Download } from 'lucide-react'

const AdministrativeReports = () => {
  const [selectedReport, setSelectedReport] = useState('campaigns')
  
  const campaignStats = [
    { campaign: 'حملة حج 1447 هـ', totalPilgrims: 200, bookedPilgrims: 150, revenue: 525000 },
    { campaign: 'حملة عمرة رجب 1447', totalPilgrims: 100, bookedPilgrims: 80, revenue: 96000 }
  ]

  const customerStats = {
    totalCustomers: 180,
    activeCustomers: 150,
    newCustomersThisMonth: 25,
    repeatCustomers: 45
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">التقارير الإدارية</h1>
          <p className="text-gray-600">تقارير شاملة عن أداء العمليات والأنشطة</p>
        </div>
        <div className="flex items-center space-x-2 space-x-reverse">
          <Select value={selectedReport} onValueChange={setSelectedReport}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="اختر نوع التقرير" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="campaigns">تقارير الحملات</SelectItem>
              <SelectItem value="customers">تقارير العملاء</SelectItem>
              <SelectItem value="services">تقارير الخدمات</SelectItem>
              <SelectItem value="operations">تقارير العمليات</SelectItem>
            </SelectContent>
          </Select>
          <Button>
            <Download className="h-4 w-4 ml-2" />
            تصدير
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-blue-600">{customerStats.totalCustomers}</div>
                <div className="text-sm text-gray-500">إجمالي العملاء</div>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-green-600">{customerStats.activeCustomers}</div>
                <div className="text-sm text-gray-500">عملاء نشطون</div>
              </div>
              <Users className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-purple-600">{campaignStats.length}</div>
                <div className="text-sm text-gray-500">الحملات النشطة</div>
              </div>
              <MapPin className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-orange-600">
                  {campaignStats.reduce((sum, c) => sum + c.bookedPilgrims, 0)}
                </div>
                <div className="text-sm text-gray-500">إجمالي الحجاج</div>
              </div>
              <Users className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Campaign Statistics */}
      {selectedReport === 'campaigns' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 space-x-reverse">
              <MapPin className="h-5 w-5" />
              <span>إحصائيات الحملات</span>
            </CardTitle>
            <CardDescription>تفاصيل أداء الحملات المختلفة</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>اسم الحملة</TableHead>
                  <TableHead>إجمالي المقاعد</TableHead>
                  <TableHead>المقاعد المحجوزة</TableHead>
                  <TableHead>نسبة الإشغال</TableHead>
                  <TableHead>الإيرادات</TableHead>
                  <TableHead>الحالة</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {campaignStats.map((campaign, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">{campaign.campaign}</TableCell>
                    <TableCell>{campaign.totalPilgrims}</TableCell>
                    <TableCell>{campaign.bookedPilgrims}</TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2 space-x-reverse">
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ width: `${(campaign.bookedPilgrims / campaign.totalPilgrims) * 100}%` }}
                          ></div>
                        </div>
                        <span className="text-sm">
                          {Math.round((campaign.bookedPilgrims / campaign.totalPilgrims) * 100)}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>${campaign.revenue.toLocaleString()}</TableCell>
                    <TableCell>
                      <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                        نشطة
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Customer Analytics */}
      {selectedReport === 'customers' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>تحليل العملاء</CardTitle>
              <CardDescription>إحصائيات تفصيلية عن قاعدة العملاء</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span>عملاء جدد هذا الشهر</span>
                  <span className="font-semibold text-green-600">{customerStats.newCustomersThisMonth}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>عملاء متكررون</span>
                  <span className="font-semibold text-blue-600">{customerStats.repeatCustomers}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>معدل الاحتفاظ بالعملاء</span>
                  <span className="font-semibold text-purple-600">85%</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>توزيع العملاء حسب المنطقة</CardTitle>
              <CardDescription>التوزيع الجغرافي للعملاء</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-48 flex items-center justify-center bg-gray-50 rounded">
                <p className="text-gray-500">خريطة توزيع العملاء</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Quick Reports */}
      <Card>
        <CardHeader>
          <CardTitle>تقارير سريعة</CardTitle>
          <CardDescription>تقارير جاهزة للتصدير والمراجعة</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Button variant="outline" className="h-24 flex flex-col items-center justify-center">
              <FileText className="h-6 w-6 mb-2" />
              <span className="text-center">تقرير الحملات الشهري</span>
            </Button>
            <Button variant="outline" className="h-24 flex flex-col items-center justify-center">
              <Users className="h-6 w-6 mb-2" />
              <span className="text-center">تقرير العملاء الجدد</span>
            </Button>
            <Button variant="outline" className="h-24 flex flex-col items-center justify-center">
              <BarChart3 className="h-6 w-6 mb-2" />
              <span className="text-center">تقرير الأداء العام</span>
            </Button>
            <Button variant="outline" className="h-24 flex flex-col items-center justify-center">
              <MapPin className="h-6 w-6 mb-2" />
              <span className="text-center">تقرير الخدمات</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default AdministrativeReports

