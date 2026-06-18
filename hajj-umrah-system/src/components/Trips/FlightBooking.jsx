import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Plane, Calendar, Clock } from 'lucide-react'

const FlightBooking = () => {
  const [flights] = useState([
    {
      id: 1,
      flightNumber: 'SV123',
      airline: 'الخطوط السعودية',
      route: 'صنعاء - جدة',
      departureDate: '2025-06-15',
      departureTime: '08:00',
      arrivalTime: '10:30',
      bookedSeats: 45,
      totalSeats: 50,
      status: 'confirmed'
    },
    {
      id: 2,
      flightNumber: 'SV456',
      airline: 'الخطوط السعودية',
      route: 'جدة - صنعاء',
      departureDate: '2025-07-10',
      departureTime: '15:00',
      arrivalTime: '17:30',
      bookedSeats: 45,
      totalSeats: 50,
      status: 'confirmed'
    }
  ])

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800'
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusText = (status) => {
    switch (status) {
      case 'confirmed': return 'مؤكد'
      case 'pending': return 'معلق'
      case 'cancelled': return 'ملغي'
      default: return status
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">حجز الطيران</h1>
        <p className="text-gray-600">إدارة حجوزات الطيران للحجاج والمعتمرين</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {flights.map((flight) => (
          <Card key={flight.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center space-x-2 space-x-reverse">
                  <Plane className="h-5 w-5" />
                  <span>{flight.flightNumber}</span>
                </CardTitle>
                <Badge className={getStatusColor(flight.status)}>
                  {getStatusText(flight.status)}
                </Badge>
              </div>
              <CardDescription>{flight.airline}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-lg">{flight.route}</h4>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">{flight.departureDate}</span>
                  </div>
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <Clock className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">{flight.departureTime} - {flight.arrivalTime}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>المقاعد المحجوزة</span>
                    <span>{flight.bookedSeats}/{flight.totalSeats}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${(flight.bookedSeats / flight.totalSeats) * 100}%` }}
                    ></div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 space-x-reverse pt-2">
                  <Button variant="outline" size="sm" className="flex-1">
                    عرض التفاصيل
                  </Button>
                  <Button variant="outline" size="sm">
                    تعديل الحجز
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>جدول الرحلات</CardTitle>
          <CardDescription>جميع رحلات الطيران المحجوزة</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>رقم الرحلة</TableHead>
                <TableHead>شركة الطيران</TableHead>
                <TableHead>المسار</TableHead>
                <TableHead>تاريخ المغادرة</TableHead>
                <TableHead>وقت المغادرة</TableHead>
                <TableHead>المقاعد المحجوزة</TableHead>
                <TableHead>الحالة</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {flights.map((flight) => (
                <TableRow key={flight.id}>
                  <TableCell className="font-medium">{flight.flightNumber}</TableCell>
                  <TableCell>{flight.airline}</TableCell>
                  <TableCell>{flight.route}</TableCell>
                  <TableCell>{flight.departureDate}</TableCell>
                  <TableCell>{flight.departureTime}</TableCell>
                  <TableCell>{flight.bookedSeats}/{flight.totalSeats}</TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(flight.status)}>
                      {getStatusText(flight.status)}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

export default FlightBooking

