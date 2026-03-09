import Sidebar from './Sidebar'
import Header from './Header'
import Footer from './Footer'
import { Outlet } from 'react-router-dom'
import { useEffect } from 'react'

export default function Layout() {
  useEffect(() => {
    // Disable navbarColorOnResize to prevent errors on resize
    if ((window as any).navbarColorOnResize) {
      window.removeEventListener('resize', (window as any).navbarColorOnResize);
      (window as any).navbarColorOnResize = null;
    }

    // Initialize charts after component mounts
    const initCharts = () => {
      const chartBars = document.getElementById('chart-bars') as HTMLCanvasElement;
      const chartLine = document.getElementById('chart-line') as HTMLCanvasElement;
      const chartLineTasks = document.getElementById('chart-line-tasks') as HTMLCanvasElement;

      if (chartBars) {
        try {
          const ctx = chartBars.getContext('2d');
          if (ctx && typeof (window as any).Chart !== 'undefined') {
            new (window as any).Chart(ctx, {
              type: 'bar',
              data: {
                labels: ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                datasets: [{
                  label: 'Views',
                  data: [50, 40, 300, 220, 500, 250, 400, 230, 500],
                  borderColor: '#3A416F',
                  backgroundColor: '#3A416F',
                  fill: false,
                  barThickness: 9
                }]
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: false }
                },
                scales: {
                  y: { beginAtZero: true }
                }
              }
            });
          }
        } catch (e) {
          console.warn('Chart bars initialization skipped');
        }
      }

      if (chartLine) {
        try {
          const ctx = chartLine.getContext('2d');
          if (ctx && typeof (window as any).Chart !== 'undefined') {
            new (window as any).Chart(ctx, {
              type: 'line',
              data: {
                labels: ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                datasets: [{
                  label: 'Sales',
                  data: [200, 300, 250, 400, 350, 500, 450, 600, 700],
                  borderColor: '#82CD47',
                  backgroundColor: 'rgba(130, 205, 71, 0.1)',
                  fill: true,
                  tension: 0.4
                }]
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: false }
                },
                scales: {
                  y: { beginAtZero: true }
                }
              }
            });
          }
        } catch (e) {
          console.warn('Chart line initialization skipped');
        }
      }

      if (chartLineTasks) {
        try {
          const ctx = chartLineTasks.getContext('2d');
          if (ctx && typeof (window as any).Chart !== 'undefined') {
            new (window as any).Chart(ctx, {
              type: 'line',
              data: {
                labels: ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                datasets: [{
                  label: 'Tasks',
                  data: [100, 200, 150, 300, 250, 400, 350, 500, 600],
                  borderColor: '#3A416F',
                  backgroundColor: 'rgba(58, 65, 111, 0.1)',
                  fill: true,
                  tension: 0.4
                }]
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: false }
                },
                scales: {
                  y: { beginAtZero: true }
                }
              }
            });
          }
        } catch (e) {
          console.warn('Chart tasks initialization skipped');
        }
      }
    };

    // Delay initialization to ensure DOM is ready
    const timer = setTimeout(initCharts, 100);

    // Handle sidebar toggler
    const sidenavToggler = document.getElementById('iconNavbarSidenav');
    const sidenav = document.getElementById('sidenav-main');

    if (sidenavToggler && sidenav) {
      sidenavToggler.addEventListener('click', (e) => {
        e.preventDefault();
        sidenav.classList.toggle('show');
      });
    }

    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <Sidebar />
      <main className="main-content position-relative max-height-vh-100 h-100 border-radius-lg overflow-x-hidden">
        <Header />
        <div className="container-fluid py-4">

          <Outlet />


          <Footer />
        </div>
      </main>
    </>
  )
}