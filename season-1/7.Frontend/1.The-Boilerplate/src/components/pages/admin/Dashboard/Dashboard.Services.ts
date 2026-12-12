/**
 * Layer: pages > admin/Dashboard
 * Purpose: today numbers and the newest orders for the admin home
 * Used by: Dashboard.Layout
 * TODO: return a promise once a dashboard endpoint exists
 */

import { adminOrders, adminStats } from '@/mocks'
import type { DashboardData } from './Dashboard.Types'

export function loadDashboard(): DashboardData {
  return {
    stats: adminStats,
    orders: adminOrders,
  }
}
