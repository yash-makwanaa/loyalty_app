from django.urls import path
from django.conf import settings
from . import views

urlpatterns = [
    path("", views.PerpsDataView.as_view(), name="market_view"),
    path("close/", views.ClosePositionView.as_view(), name="position_close_view"),
    path("spot/", views.SpotDataView.as_view(), name="spot_view"),
    path("chart/", views.ChartDataView.as_view(), name="chart_view"),
    path("order/", views.OrdersView.as_view(), name="orders_view"),
    path("order/history/", views.OrdersHistory.as_view(), name="orders_view"),
    path("order/<int:order_id>/", views.OrderDetailView.as_view(), name="order_detail_view"),
    path("position/", views.PorfolioView.as_view(), name="portfolio_view"),
    path("transfer/spot-to-perp/", views.SpotToPerpView.as_view(), name="spot_to_perp_view"),
    path("transfer/perp-to-spot/", views.PerpToSpotView.as_view(), name="perp_to_spot_view"),
]

if (settings.ENABLE_PING):
    urlpatterns.append(
        path("ping/", views.PingView.as_view(), name="ping_view"))
