export default function AnalyticsPage() {
  return (
    <div className="container-fluid py-4">
      <div className="row">
        <div className="col-md-6 mb-4">
          <div className="card">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h6 className="text-lg font-weight-bolder">إجمالي المبيعات</h6>
              </div>
              <h3 className="text-3xl font-weight-bold text-success mb-0">$15,250</h3>
              <p className="text-xs text-secondary mt-2">+12% من الشهر الماضي</p>
            </div>
          </div>
        </div>
        <div className="col-md-6 mb-4">
          <div className="card">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h6 className="text-lg font-weight-bolder">عدد العملاء</h6>
              </div>
              <h3 className="text-3xl font-weight-bold text-info mb-0">1,245</h3>
              <p className="text-xs text-secondary mt-2">+8% من الشهر الماضي</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
