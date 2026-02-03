var jqEasyUI = jQuery.noConflict(true);
$ = jqEasyUI;
function getLegend(chartName, chartData, chartObj, scb) {
	$.ajax({
		url: "assets/histogram/Legend.data", success: function (data) {
			var data = JSON.parse(data)[chartName];
			var container = $('#mainDiv'),
				zIndex = 10,
				chart = ReflectUtil.newInstance(chartName, container, zIndex);
			var container1 = $('#mainDiv1');
			var container2 = $('#mainDiv2');
			var chart1 = ReflectUtil.newInstance(chartName, container1, zIndex);
			var chart2 = ReflectUtil.newInstance(chartName, container2, zIndex);
			data.Properties.Object.x = 640;
			data.Properties.Object.y = 10;
			data.Properties.Object.width = 175;
			data.Properties.Object.height = 300;
			data.Properties.Object.legendCheckbox = true;
			data.Properties.Object.associatedChartId = chartData.Properties.Object.objectID;
			data.Properties.Object.Legend.showBorder = true;
			chart.associatedChartObject = chartObj;
			chart.getAssociatedChartObject = function () {
				return chartObj;
			}
			chart.setProperty(data.Properties);
			chart.draw();
			scb && scb(data, chart);
			chart1.associatedChartObject = chartObj;
			chart1.getAssociatedChartObject = function () {
				return chartObj;
			}
			chart1.setProperty(data.Properties);
			chart1.draw();
			scb && scb(data, chart1);
		}
	});
};
function draw(chartName, dataPlot, divId, monitoringPageSpecific, extention) {
	const childCount = document.getElementsByClassName('timeline-chart-div').length;
	const parentDimension = document.getElementsByClassName('timeline-chart-div')[0]?.offsetParent?.getBoundingClientRect();
	const index = +divId.slice(-1) % 3;
	const graphWidth = parentDimension?.width / childCount;
	$(".draggableWidgetDiv").remove();
	$.ajax({
		url: 'assets/charts/' + `${chartName}${extention ? extention : ''}` + '.data', success: function (data) {
			var data = JSON.parse(data)[chartName];
			switch (chartName) {
				case 'LineChart':
					data.Data = dataPlot.Data;
					data.Fields = dataPlot.Fields;
					data.Properties.Object.height = dataPlot.Properties[0].height;
					data.Properties.Object.width = dataPlot.Properties[0].width;
					data.Properties.Object.x = dataPlot.Properties[0].x;
					data.Properties.Object.y = dataPlot.Properties[0].y;
					data.Properties.Object.position = dataPlot.Properties[0].position;
					data.Properties.Object.Chart.Title.showTitle = dataPlot.Properties[0].Chart.Title.showTitle;
					data.Properties.Object.Chart.SubTitle.showSubTitle = dataPlot.Properties[0].Chart.SubTitle.showSubTitle;
					data.Properties.Object.Chart.SubTitle.Description = dataPlot.Properties[0].Chart.SubTitle.Description;
					data.Properties.Object.Chart.SubTitle.Align = dataPlot.Properties[0].Chart.SubTitle.Align;
					data.Properties.Object.Chart.xAxis.Description = dataPlot.Properties[0].Chart.xAxis.Description;
					data.Properties.Object.Chart.xAxis.LabelTilted = dataPlot.Properties[0].Chart.xAxis.LabelTilted;
					data.Properties.Object.Chart.xAxis.Labelrotation = dataPlot.Properties[0].Chart.xAxis.Labelrotation;
					data.Properties.Object.Chart.xAxis.LabelFontSize = dataPlot.Properties[0].Chart.xAxis.LabelFontSize;
					data.Properties.Object.Chart.yAxis.Description = dataPlot.Properties[0].Chart.yAxis.Description;
					data.Properties.Object.Chart.showTitle = dataPlot.Properties[0].Chart.showTitle;
					data.Properties.Object.Chart.showMaximizeButton = dataPlot.Properties[0].Chart.showMaximizeButton;
					data.Properties.Object.Chart.showGradient = dataPlot.Properties[0].Chart.showGradient;
					data.Properties.Object.Chart.id = dataPlot.Properties[0].Chart.id;
					data.Properties.Object.objectID = dataPlot.Properties[0].objectID;
					break;
				case 'PieChart':
					data.Data = dataPlot.Data;
					data.Fields = dataPlot.Fields;
					data.Properties.Object.height = dataPlot.Properties.height;
					data.Properties.Object.width = dataPlot.Properties.width;
					data.Properties.Object.x = dataPlot.Properties.x;
					data.Properties.Object.y = dataPlot.Properties.y;
					data.Properties.Object.position = dataPlot.Properties.position;
					data.Properties.Object.Chart.Title.showTitle = dataPlot.Properties.Chart.Title.showTitle;
					data.Properties.Object.Chart.SubTitle.showSubTitle = dataPlot.Properties.Chart.SubTitle.showSubTitle;
					data.Properties.Object.Chart.SubTitle.Description = dataPlot.Properties.Chart.SubTitle.Description;
					data.Properties.Object.Chart.SubTitle.Align = dataPlot.Properties.Chart.SubTitle.Align;
					data.Properties.Object.Chart.SubTitle.FontSize = dataPlot.Properties.Chart.SubTitle.FontSize
					data.Properties.Object.Chart.SubTitle.FontFamily = dataPlot.Properties.Chart.SubTitle.FontFamily
					data.Properties.Object.Chart.SubTitle.FontStyle = dataPlot.Properties.Chart.SubTitle.FontStyle
					data.Properties.Object.Chart.SubTitle.FontWeight = dataPlot.Properties.Chart.SubTitle.FontWeight
					data.Properties.Object.Chart.SubTitle.FontColor = dataPlot.Properties.Chart.SubTitle.FontColor
					// data.Properties.Object.Chart.xAxis.Description = dataPlot.Properties.Chart.xAxis.Description;
					// data.Properties.Object.Chart.xAxis.LabelTilted = dataPlot.Properties.Chart.xAxis.LabelTilted;
					// data.Properties.Object.Chart.xAxis.Labelrotation = dataPlot.Properties.Chart.xAxis.Labelrotation;
					// data.Properties.Object.Chart.xAxis.LabelFontSize = dataPlot.Properties.Chart.xAxis.LabelFontSize;
					// data.Properties.Object.Chart.yAxis.Description = dataPlot.Properties.Chart.yAxis.Description;
					data.Properties.Object.Chart.showTitle = dataPlot.Properties.Chart.showTitle;
					data.Properties.Object.Chart.showMaximizeButton = dataPlot.Properties.Chart.showMaximizeButton;
					data.Properties.Object.Chart.showGradient = dataPlot.Properties.Chart.showGradient;
					data.Properties.Object.Chart.id = dataPlot.Properties.Chart.id;
					data.Properties.Object.objectID = dataPlot.Properties.objectID;
					break;
				case 'TreeMapChart': break;
				case 'TimelineChart':
					data.Data = dataPlot.Data;
					data.Fields = dataPlot.Fields;
					data.Properties.Object.height = dataPlot.Properties.height;
					if (monitoringPageSpecific && parentDimension) {
						data.Properties.Object.width = graphWidth;
						switch(index) {
							case 0:
								data.Properties.Object.x = 5 + graphWidth + 5 + 5 + graphWidth + 5 + 5;
								break;
							case 1:
								data.Properties.Object.x = 5 + graphWidth + 5 + 5;
								break;
							case 2:
								data.Properties.Object.x = 5;
								break;
						}
					} else {
						data.Properties.Object.width = dataPlot.Properties.width;
						data.Properties.Object.x = dataPlot.Properties.x;
					}
					data.Properties.Object.y = dataPlot.Properties.y;
					data.Properties.Object.position = dataPlot.Properties.position;
					data.Properties.Object.Chart.showTooltip = dataPlot.Properties.Chart.showTooltip;
					data.Properties.Object.Chart.Title.showTitle = dataPlot.Properties.Chart.Title.showTitle;
					data.Properties.Object.Chart.SubTitle.showSubTitle = dataPlot.Properties.Chart.SubTitle.showSubTitle;
					data.Properties.Object.Chart.SubTitle.FontSize = dataPlot.Properties.Chart.SubTitle.FontSize;
					data.Properties.Object.Chart.SubTitle.FontFamily = dataPlot.Properties.Chart.SubTitle.FontFamily;
					data.Properties.Object.Chart.SubTitle.FontStyle = dataPlot.Properties.Chart.SubTitle.FontStyle;
					data.Properties.Object.Chart.SubTitle.FontWeight = dataPlot.Properties.Chart.SubTitle.FontWeight;
					data.Properties.Object.Chart.SubTitle.FontColor = dataPlot.Properties.Chart.SubTitle.FontColor;
					data.Properties.Object.Chart.SubTitle.Description = dataPlot.Properties.Chart.SubTitle.Description;
					data.Properties.Object.Chart.SubTitle.Align = dataPlot.Properties.Chart.SubTitle.Align;
					data.Properties.Object.Chart.xAxis.Description = dataPlot.Properties.Chart.xAxis.Description;
					data.Properties.Object.Chart.xAxis.LabelTilted = dataPlot.Properties.Chart.xAxis.LabelTilted;
					data.Properties.Object.Chart.xAxis.Labelrotation = dataPlot.Properties.Chart.xAxis.Labelrotation;
					data.Properties.Object.Chart.xAxis.LabelFontSize = dataPlot.Properties.Chart.xAxis.LabelFontSize;
					data.Properties.Object.Chart.yAxis.Description = dataPlot.Properties.Chart.yAxis.Description;
					data.Properties.Object.Chart.showTitle = dataPlot.Properties.Chart.showTitle;
					data.Properties.Object.Chart.showMaximizeButton = dataPlot.Properties.Chart.showMaximizeButton;
					data.Properties.Object.Chart.showGradient = dataPlot.Properties.Chart.showGradient;
					data.Properties.Object.Chart.id = dataPlot.Properties.Chart.id;
					data.Properties.Object.objectID = dataPlot.Properties.objectID;
					break;
				case 'BarChart':
					data.Data = dataPlot.Data;
					data.Fields = dataPlot.Fields;
					data.Properties.Object.height = dataPlot.Properties.height;
					data.Properties.Object.width = dataPlot.Properties.width;
					data.Properties.Object.x = dataPlot.Properties.x;
					data.Properties.Object.y = dataPlot.Properties.y;
					data.Properties.Object.position = dataPlot.Properties.position;
					data.Properties.Object.Chart.Title.showTitle = dataPlot.Properties.Chart.Title.showTitle;
					data.Properties.Object.Chart.SubTitle.showSubTitle = dataPlot.Properties.Chart.SubTitle.showSubTitle;
					data.Properties.Object.Chart.SubTitle.Description = dataPlot.Properties.Chart.SubTitle.Description;
					data.Properties.Object.Chart.SubTitle.Align = dataPlot.Properties.Chart.SubTitle.Align;
					data.Properties.Object.Chart.xAxis.Description = dataPlot.Properties.Chart.xAxis.Description;
					data.Properties.Object.Chart.xAxis.LabelTilted = dataPlot.Properties.Chart.xAxis.LabelTilted;
					data.Properties.Object.Chart.xAxis.Labelrotation = dataPlot.Properties.Chart.xAxis.Labelrotation;
					data.Properties.Object.Chart.xAxis.LabelFontSize = dataPlot.Properties.Chart.xAxis.LabelFontSize;
					data.Properties.Object.Chart.yAxis.Description = dataPlot.Properties.Chart.yAxis.Description;
					data.Properties.Object.Chart.showTitle = dataPlot.Properties.Chart.showTitle;
					data.Properties.Object.Chart.showMaximizeButton = dataPlot.Properties.Chart.showMaximizeButton;
					data.Properties.Object.Chart.showGradient = dataPlot.Properties.Chart.showGradient;
					data.Properties.Object.Chart.id = dataPlot.Properties.Chart.id;
					data.Properties.Object.objectID = dataPlot.Properties.objectID;
					break;
			}
			try {
				$("#mainDiv").mouseout(function () {
					$("#toolTipDiv").hide();
				});
				var container = $('#mainDiv'),
					zIndex = 10,
					chart = ReflectUtil.newInstance(chartName, container, zIndex);
				if (data?.Properties && data?.Data && data?.Fields) {
					chart.setProperty(data.Properties);
					chart.setDataProvider(data.Data);
					chart.setFields(data.Fields);
					chart.draw();
				}
			} catch (e) {
				var container1 = $('#' + divId),
					zIndex = 10,
					chart1 = ReflectUtil.newInstance(chartName, container1, zIndex);
				if (data?.Properties && data?.Data && data?.Fields) {
					chart1.setProperty(data.Properties);
					chart1.setDataProvider(data.Data);
					chart1.setFields(data.Fields);
					chart1.draw();
				}
			}
		}
	});
}