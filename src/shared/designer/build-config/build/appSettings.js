var opendoc = false;

/** GLOBAL Properties related to the application Which needs to be changed on client req **/
var global = {
	"preference": "",
	"componetIDPrefix": "BVZ",
	"versionLabel": "4.5.0",
	"dashboardJSONForPreview": "",
	"versionDetail": "9.0",
	"buildDate": "May 13, 19:05"
};
global.src_url_designhome = {};
global.src_url_designhome.prodJS = [
	"build-config/build/ui-codemirror.min.js?v=9.0.20240513.190539",
	"build-config/build/bvzNumberSpinner.min.js?v=9.0.20240513.190539",
	"build-config/build/designer.ctrl.min.js?v=9.0.20240513.190539",
	"build-config/build/designer.fact.min.js?v=9.0.20240513.190539",
	"build-config/build/designer.dir.min.js?v=9.0.20240513.190539"
];
global.src_url_designhome.devJS = [
	"./resources/plugins/angularjs/ui-codemirror.js?v=9.0.20240513.190539",
	"./resources/plugins/bvzPlugins/js/bvzNumberSpinner.js?v=9.0.20240513.190539",
	"./common/app.js?v=9.0.20240513.190539",
	"./directives/DesignerDirective.js?v=9.0.20240513.190539",
	"./directives/DataSourceDirective.js?v=9.0.20240513.190539",
	"./directives/PropertyDirective.js?v=9.0.20240513.190539",
	"./directives/angular-drag-and-drop-lists.js?v=9.0.20240513.190539",
	"./factories/ServiceFactory.js?v=9.0.20240513.190539",
	"./factories/DesignerFactory.js?v=9.0.20240513.190539",
	"./controllers/DatasetController.js?v=9.0.20240513.190539",
	"./controllers/DesignerController.js?v=9.0.20240513.190539",
	"./controllers/MainMenuController.js?v=9.0.20240513.190539",
	"./controllers/DesignerPropertyController.js?v=9.0.20240513.190539",
	"./controllers/DashboardDesignerController.js?v=9.0.20240513.190539",
	"./controllers/WidgetController.js?v=9.0.20240513.190539",
	"./controllers/DPController.js?v=9.0.20240513.190539",
	"./controllers/PropertyController.js?v=9.0.20240513.190539",
	"./controllers/UserScriptController.js?v=9.0.20240513.190539",
	"./controllers/ComponentAttributeController.js?v=9.0.20240513.190539",
	"./controllers/ObjectBrowserController.js?v=9.0.20240513.190539",
	"./controllers/FileExplorerController.js?v=9.0.20240513.190539",
	"./controllers/HelpController.js?v=9.0.20240513.190539"
];

global.src_url_designhome.prodCSS = [
	"build-config/build/bvzNumberSpinner.min.css?v=9.0.20240513.190539",
	"build-config/build/designer.min.css?v=9.0.20240513.190539"
];
global.src_url_designhome.devCSS = [
	"resources/css/help.css?v=9.0.20240513.190539",
	"resources/css/Designer.css?v=9.0.20240513.190539",
	"resources/plugins/bvzPlugins/css/bvzNumberSpinner.css?v=9.0.20240513.190539"
];

global.src_url_importcomponents = {};
global.src_url_importcomponents.parent_prodJS = [
	"../charting/build-config/build/bizviz.charting/chartingBase.min.js?v=9.0.20240513.190539",
	"../charting/build-config/build/bizviz.framework/chartingFramework.min.js?v=9.0.20240513.190539"
];
global.src_url_importcomponents.prodJS = [
	"../charting/build-config/build/bizviz.charting/components/buttons/ExportPlugin.min.js?v=9.0.20240513.190539",
	"../charting/build-config/build/bizviz.charting/chartingComponents.min.js?v=9.0.20240513.190539",
];
global.src_url_importcomponents.parent_devJS = [
	"../charting/src/bizviz.charting/Widget.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/Chart.js?v=9.0.20240513.190539",

	"../charting/src/bizviz.charting/components/buttons/ExportPlugin.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/DataGrid.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/Filter.js?v=9.0.20240513.190539",

	"../charting/src/bizviz.framework/Parser.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.framework/DataManager.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.framework/ServiceManager.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.framework/GlobalVariableController.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.framework/RendererController.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.framework/FrameworkUtil.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.framework/FrameworkController.js?v=9.0.20240513.190539"
]

global.src_url_importcomponents.devJS = [
	"../charting/src/bizviz.charting/components/buttons/ExportToPPTButton.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/buttons/FilterSaver.js?v=9.0.20240513.190539",

	"../charting/src/bizviz.charting/components/charts/AreaChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/BarChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/BubbleChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/BoxPlotChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/CandleStickChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/ChevronChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/CircumplexChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/ColumnStackChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/CustomChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/DecompositionChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/DecisionTreeChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/GroupBarChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/GroupColumnChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/HeatMapChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/HistogramChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/InvertedFunnelChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/LineChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/KnowledgeGraphChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/KPITile.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/MitoPlotChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/MixedChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/PieChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/ProgressChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/ProjectTimelineChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/PyramidChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/ScatteredPlotChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/SentimentPlotChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/SimpleFunnelChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/SparkLineChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/SpiderChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/SankeyChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/TimelineChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/TreeMapChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/TrellisChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/WaterfallChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/WordCloudChart.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/charts/NewWordCloudChart.js?v=9.0.20240513.190539",

	"../charting/src/bizviz.charting/components/maps/WorldMapChart.js?v=9.0.20240513.190539",

	"../charting/src/bizviz.charting/components/datagrids/DynamicDataGrid.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/datagrids/SimpleDataGrid.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/datagrids/PagingDataGrid.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/datagrids/TreeGrid.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/datagrids/JExcelDataGrid.js?v=9.0.20240513.190539",

	"../charting/src/bizviz.charting/components/filters/CheckboxFilter.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/filters/ComboFilter.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/filters/HierarchicalCombo.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/filters/ListFilter.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/filters/RadioFilter.js?v=9.0.20240513.190539",

	"../charting/src/bizviz.charting/components/container/Rectangle.js?v=9.0.20240513.190539",

	"../charting/src/bizviz.charting/components/singleValuedComponent/Bullet.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/singleValuedComponent/DataSearch.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/singleValuedComponent/DatePicker.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/singleValuedComponent/Gauge.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/singleValuedComponent/GuidedTour.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/singleValuedComponent/HSlider.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/singleValuedComponent/ImageComponent.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/singleValuedComponent/InfoButton.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/singleValuedComponent/Label.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/singleValuedComponent/Legend.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/singleValuedComponent/NumericStepper.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/singleValuedComponent/SemiGauge.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/singleValuedComponent/SVGImage.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/singleValuedComponent/SVGShape.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/singleValuedComponent/TextBox.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/singleValuedComponent/InputBox.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/singleValuedComponent/Trend.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/singleValuedComponent/UrlButton.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/singleValuedComponent/InputButton.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/singleValuedComponent/TabComponent.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/singleValuedComponent/VSlider.js?v=9.0.20240513.190539",
	"../charting/src/bizviz.charting/components/singleValuedComponent/FilterChips.js?v=9.0.20240513.190539",
];

var dGlobals = {};
dGlobals.src_url_charts = {};
/**  Source URLS of components DEVELOPMENT **/
dGlobals.src_url_charts.devJS = {
	AreaChart : "src/bizviz.charting/components/charts/AreaChart.js?v=9.0.20240513.190539",
	BarChart : "src/bizviz.charting/components/charts/BarChart.js?v=9.0.20240513.190539",
	BoxPlotChart : "src/bizviz.charting/components/charts/BoxPlotChart.js?v=9.0.20240513.190539",
	BubbleChart : "src/bizviz.charting/components/charts/BubbleChart.js?v=9.0.20240513.190539",
	CandleStickChart : "src/bizviz.charting/components/charts/CandleStickChart.js?v=9.0.20240513.190539",
	ChevronChart : "src/bizviz.charting/components/charts/ChevronChart.js?v=9.0.20240513.190539",
	CircumplexChart : "src/bizviz.charting/components/charts/CircumplexChart.js?v=9.0.20240513.190539",
	ColumnStackChart : "src/bizviz.charting/components/charts/ColumnStackChart.js?v=9.0.20240513.190539",
	CustomChart : "src/bizviz.charting/components/charts/CustomChart.js?v=9.0.20240513.190539",
	DecisionTreeChart:"src/bizviz.charting/components/charts/DecisionTreeChart.js?v=9.0.20240513.190539",
	DecompositionChart:"src/bizviz.charting/components/charts/DecompositionChart.js?v=9.0.20240513.190539",
	GroupBarChart : "src/bizviz.charting/components/charts/GroupBarChart.js?v=9.0.20240513.190539",
	GroupColumnChart : "src/bizviz.charting/components/charts/GroupColumnChart.js?v=9.0.20240513.190539",
	HeatMapChart : "src/bizviz.charting/components/charts/HeatMapChart.js?v=9.0.20240513.190539",
	HistogramChart : "src/bizviz.charting/components/charts/HistogramChart.js?v=9.0.20240513.190539",
	KnowledgeGraphChart : "src/bizviz.charting/components/charts/KnowledgeGraphChart.js?v=9.0.20240513.190539",
	KPITile : "src/bizviz.charting/components/charts/KPITile.js?v=9.0.20240513.190539",
	LineChart : "src/bizviz.charting/components/charts/LineChart.js?v=9.0.20240513.190539",
	MitoPlotChart : "src/bizviz.charting/components/charts/MitoPlotChart.js?v=9.0.20240513.190539",
	MixedChart : "src/bizviz.charting/components/charts/MixedChart.js?v=9.0.20240513.190539",
	PieChart : "src/bizviz.charting/components/charts/PieChart.js?v=9.0.20240513.190539",
	ProgressChart : "src/bizviz.charting/components/charts/ProgressChart.js?v=9.0.20240513.190539",
	ProjectTimelineChart : "src/bizviz.charting/components/charts/ProjectTimelineChart.js?v=9.0.20240513.190539",
	ScatteredPlotChart : "src/bizviz.charting/components/charts/ScatteredPlotChart.js?v=9.0.20240513.190539",
	SentimentPlotChart : "src/bizviz.charting/components/charts/SentimentPlotChart.js?v=9.0.20240513.190539",
	SparkLineChart : "src/bizviz.charting/components/charts/SparkLineChart.js?v=9.0.20240513.190539",
	SpiderChart : "src/bizviz.charting/components/charts/SpiderChart.js?v=9.0.20240513.190539",
	SankeyChart : "src/bizviz.charting/components/charts/SankeyChart.js?v=9.0.20240513.190539",
	TimelineChart : "src/bizviz.charting/components/charts/TimelineChart.js?v=9.0.20240513.190539",
	TreeMapChart : "src/bizviz.charting/components/charts/TreeMapChart.js?v=9.0.20240513.190539",
	TrellisChart : "src/bizviz.charting/components/charts/TrellisChart.js?v=9.0.20240513.190539",
	WordCloudChart : "src/bizviz.charting/components/charts/WordCloudChart.js?v=9.0.20240513.190539",
	NewWordCloudChart : "src/bizviz.charting/components/charts/NewWordCloudChart.js?v=9.0.20240513.190539",
	WaterfallChart : "src/bizviz.charting/components/charts/WaterfallChart.js?v=9.0.20240513.190539",
	WorldMapChart : "src/bizviz.charting/components/maps/WorldMapChart.js?v=9.0.20240513.190539",

	SimpleFunnelChart : "src/bizviz.charting/components/charts/SimpleFunnelChart.js?v=9.0.20240513.190539",
	InvertedFunnelChart : "src/bizviz.charting/components/charts/InvertedFunnelChart.js?v=9.0.20240513.190539",
	PyramidChart : "src/bizviz.charting/components/charts/PyramidChart.js?v=9.0.20240513.190539",

	Rectangle : "src/bizviz.charting/components/container/Rectangle.js?v=9.0.20240513.190539",

	DynamicDataGrid : "src/bizviz.charting/components/datagrids/DynamicDataGrid.js?v=9.0.20240513.190539",
	SimpleDataGrid : "src/bizviz.charting/components/datagrids/SimpleDataGrid.js?v=9.0.20240513.190539",
	PagingDataGrid : "src/bizviz.charting/components/datagrids/PagingDataGrid.js?v=9.0.20240513.190539",
	TreeGrid : "src/bizviz.charting/components/datagrids/TreeGrid.js?v=9.0.20240513.190539",
	ScoreCard : "src/bizviz.charting/components/datagrids/TreeGrid.js?v=9.0.20240513.190539",
	JExcelDataGrid : "src/bizviz.charting/components/datagrids/JExcelDataGrid.js?v=9.0.20240513.190539",

	CheckboxFilter : "src/bizviz.charting/components/filters/CheckboxFilter.js?v=9.0.20240513.190539",
	ComboFilter : "src/bizviz.charting/components/filters/ComboFilter.js?v=9.0.20240513.190539",
	HierarchicalCombo : "src/bizviz.charting/components/filters/HierarchicalCombo.js?v=9.0.20240513.190539",
	ListFilter : "src/bizviz.charting/components/filters/ListFilter.js?v=9.0.20240513.190539",
	RadioFilter : "src/bizviz.charting/components/filters/RadioFilter.js?v=9.0.20240513.190539",

	ExportToPPTButton :"src/bizviz.charting/components/buttons/ExportToPPTButton.js?v=9.0.20240513.190539",
	FilterSaver :"src/bizviz.charting/components/buttons/FilterSaver.js?v=9.0.20240513.190539",
	Bullet : "src/bizviz.charting/components/singleValuedComponent/Bullet.js?v=9.0.20240513.190539",
	DataSearch : "src/bizviz.charting/components/singleValuedComponent/DataSearch.js?v=9.0.20240513.190539",
	DatePicker : "src/bizviz.charting/components/singleValuedComponent/DatePicker.js?v=9.0.20240513.190539",
	Gauge : "src/bizviz.charting/components/singleValuedComponent/Gauge.js?v=9.0.20240513.190539",
	GuidedTour : "src/bizviz.charting/components/singleValuedComponent/GuidedTour.js?v=9.0.20240513.190539",
	SemiGauge : "src/bizviz.charting/components/singleValuedComponent/SemiGauge.js?v=9.0.20240513.190539",
	HSlider : "src/bizviz.charting/components/singleValuedComponent/HSlider.js?v=9.0.20240513.190539",
	ImageComponent : "src/bizviz.charting/components/singleValuedComponent/ImageComponent.js?v=9.0.20240513.190539",
	InfoButton : "src/bizviz.charting/components/singleValuedComponent/InfoButton.js?v=9.0.20240513.190539",
	Label : "src/bizviz.charting/components/singleValuedComponent/Label.js?v=9.0.20240513.190539",
	Legend : "src/bizviz.charting/components/singleValuedComponent/Legend.js?v=9.0.20240513.190539",
	NumericStepper : "src/bizviz.charting/components/singleValuedComponent/NumericStepper.js?v=9.0.20240513.190539",
	SVGImage : "src/bizviz.charting/components/singleValuedComponent/SVGImage.js?v=9.0.20240513.190539",
	SVGShape : "src/bizviz.charting/components/singleValuedComponent/SVGShape.js?v=9.0.20240513.190539",
	TextBox : "src/bizviz.charting/components/singleValuedComponent/TextBox.js?v=9.0.20240513.190539",
	InputBox : "src/bizviz.charting/components/singleValuedComponent/InputBox.js?v=9.0.20240513.190539",
	Trend : "src/bizviz.charting/components/singleValuedComponent/Trend.js?v=9.0.20240513.190539",
	UrlButton : "src/bizviz.charting/components/singleValuedComponent/UrlButton.js?v=9.0.20240513.190539",
	InputButton : "src/bizviz.charting/components/singleValuedComponent/InputButton.js?v=9.0.20240513.190539",
	TabComponent : "src/bizviz.charting/components/singleValuedComponent/TabComponent.js?v=9.0.20240513.190539",
	VSlider : "src/bizviz.charting/components/singleValuedComponent/VSlider.js?v=9.0.20240513.190539",
	FilterChips : "src/bizviz.charting/components/singleValuedComponent/FilterChips.js?v=9.0.20240513.190539"
};
/**  Source URLS of components PRODUCTION **/
dGlobals.src_url_charts.prodJS = {
	AreaChart : "build-config/build/bizviz.charting/components/charts/AreaChart.min.js?v=9.0.20240513.190539",
	BarChart : "build-config/build/bizviz.charting/components/charts/BarChart.min.js?v=9.0.20240513.190539",
	BoxPlotChart : "build-config/build/bizviz.charting/components/charts/BoxPlotChart.min.js?v=9.0.20240513.190539",
	BubbleChart : "build-config/build/bizviz.charting/components/charts/BubbleChart.min.js?v=9.0.20240513.190539",
	CandleStickChart : "build-config/build/bizviz.charting/components/charts/CandleStickChart.min.js?v=9.0.20240513.190539",
	ChevronChart : "build-config/build/bizviz.charting/components/charts/ChevronChart.min.js?v=9.0.20240513.190539",
	CircumplexChart : "build-config/build/bizviz.charting/components/charts/CircumplexChart.min.js?v=9.0.20240513.190539",
	ColumnStackChart : "build-config/build/bizviz.charting/components/charts/ColumnStackChart.min.js?v=9.0.20240513.190539",
	CustomChart : "build-config/build/bizviz.charting/components/charts/CustomChart.min.js?v=9.0.20240513.190539",
	DecisionTreeChart: "build-config/build/bizviz.charting/components/charts/DecisionTreeChart.min.js?v=9.0.20240513.190539",
	DecompositionChart: "build-config/build/bizviz.charting/components/charts/DecompositionChart.min.js?v=9.0.20240513.190539",
	GroupBarChart : "build-config/build/bizviz.charting/components/charts/GroupBarChart.min.js?v=9.0.20240513.190539",
	GroupColumnChart : "build-config/build/bizviz.charting/components/charts/GroupColumnChart.min.js?v=9.0.20240513.190539",
	HeatMapChart : "build-config/build/bizviz.charting/components/charts/HeatMapChart.min.js?v=9.0.20240513.190539",
	HistogramChart : "build-config/build/bizviz.charting/components/charts/HistogramChart.min.js?v=9.0.20240513.190539",
	KnowledgeGraphChart : "build-config/build/bizviz.charting/components/charts/KnowledgeGraphChart.min.js?v=9.0.20240513.190539",
	KPITile : "build-config/build/bizviz.charting/components/charts/KPITile.min.js?v=9.0.20240513.190539",
	LineChart : "build-config/build/bizviz.charting/components/charts/LineChart.min.js?v=9.0.20240513.190539",
	MitoPlotChart : "build-config/build/bizviz.charting/components/charts/MitoPlotChart.min.js?v=9.0.20240513.190539",
	MixedChart : "build-config/build/bizviz.charting/components/charts/MixedChart.min.js?v=9.0.20240513.190539",
	PieChart : "build-config/build/bizviz.charting/components/charts/PieChart.min.js?v=9.0.20240513.190539",
	ProgressChart : "build-config/build/bizviz.charting/components/charts/ProgressChart.min.js?v=9.0.20240513.190539",
	ProjectTimelineChart : "build-config/build/bizviz.charting/components/charts/ProjectTimelineChart.min.js?v=9.0.20240513.190539",
	ScatteredPlotChart : "build-config/build/bizviz.charting/components/charts/ScatteredPlotChart.min.js?v=9.0.20240513.190539",
	SentimentPlotChart : "build-config/build/bizviz.charting/components/charts/SentimentPlotChart.min.js?v=9.0.20240513.190539",
	SparkLineChart : "build-config/build/bizviz.charting/components/charts/SparkLineChart.min.js?v=9.0.20240513.190539",
	SpiderChart : "build-config/build/bizviz.charting/components/charts/SpiderChart.min.js?v=9.0.20240513.190539",
	SankeyChart : "build-config/build/bizviz.charting/components/charts/SankeyChart.min.js?v=9.0.20240513.190539",
	TimelineChart : "build-config/build/bizviz.charting/components/charts/TimelineChart.min.js?v=9.0.20240513.190539",
	TreeMapChart : "build-config/build/bizviz.charting/components/charts/TreeMapChart.min.js?v=9.0.20240513.190539",
	TrellisChart : "build-config/build/bizviz.charting/components/charts/TrellisChart.min.js?v=9.0.20240513.190539",
	WaterfallChart : "build-config/build/bizviz.charting/components/charts/WaterfallChart.min.js?v=9.0.20240513.190539",
	WordCloudChart : "build-config/build/bizviz.charting/components/charts/WordCloudChart.min.js?v=9.0.20240513.190539",
	NewWordCloudChart : "build-config/build/bizviz.charting/components/charts/NewWordCloudChart.min.js?v=9.0.20240513.190539",
	WorldMapChart : "build-config/build/bizviz.charting/components/maps/WorldMapChart.min.js?v=9.0.20240513.190539",

	SimpleFunnelChart : "build-config/build/bizviz.charting/components/charts/SimpleFunnelChart.min.js?v=9.0.20240513.190539",
	InvertedFunnelChart : "build-config/build/bizviz.charting/components/charts/InvertedFunnelChart.min.js?v=9.0.20240513.190539",
	PyramidChart : "build-config/build/bizviz.charting/components/charts/PyramidChart.min.js?v=9.0.20240513.190539",

	Rectangle : "build-config/build/bizviz.charting/components/container/Rectangle.min.js?v=9.0.20240513.190539",
	
	DynamicDataGrid : "build-config/build/bizviz.charting/components/datagrids/DynamicDataGrid.min.js?v=9.0.20240513.190539",
	SimpleDataGrid : "build-config/build/bizviz.charting/components/datagrids/SimpleDataGrid.min.js?v=9.0.20240513.190539",
	PagingDataGrid : "build-config/build/bizviz.charting/components/datagrids/PagingDataGrid.min.js?v=9.0.20240513.190539",
	TreeGrid : "build-config/build/bizviz.charting/components/datagrids/TreeGrid.min.js?v=9.0.20240513.190539",
	ScoreCard : "build-config/build/bizviz.charting/components/datagrids/TreeGrid.min.js?v=9.0.20240513.190539",
	JExcelDataGrid : "build-config/build/bizviz.charting/components/datagrids/JExcelDataGrid.min.js?v=9.0.20240513.190539",

	CheckboxFilter : "build-config/build/bizviz.charting/components/filters/CheckboxFilter.min.js?v=9.0.20240513.190539",
	ComboFilter : "build-config/build/bizviz.charting/components/filters/ComboFilter.min.js?v=9.0.20240513.190539",
	HierarchicalCombo : "build-config/build/bizviz.charting/components/filters/HierarchicalCombo.min.js?v=9.0.20240513.190539",
	ListFilter : "build-config/build/bizviz.charting/components/filters/ListFilter.min.js?v=9.0.20240513.190539",
	RadioFilter : "build-config/build/bizviz.charting/components/filters/RadioFilter.min.js?v=9.0.20240513.190539",

	ExportToPPTButton :"build-config/build/bizviz.charting/components/buttons/ExportToPPTButton.min.js?v=9.0.20240513.190539",
	FilterSaver :"build-config/build/bizviz.charting/components/buttons/FilterSaver.min.js?v=9.0.20240513.190539",
	Bullet : "build-config/build/bizviz.charting/components/singleValuedComponent/Bullet.min.js?v=9.0.20240513.190539",
	DataSearch : "build-config/build/bizviz.charting/components/singleValuedComponent/DataSearch.min.js?v=9.0.20240513.190539",
	DatePicker : "build-config/build/bizviz.charting/components/singleValuedComponent/DatePicker.min.js?v=9.0.20240513.190539",
	Gauge : "build-config/build/bizviz.charting/components/singleValuedComponent/Gauge.min.js?v=9.0.20240513.190539",
	GuidedTour : "build-config/build/bizviz.charting/components/singleValuedComponent/GuidedTour.min.js?v=9.0.20240513.190539",
	HSlider : "build-config/build/bizviz.charting/components/singleValuedComponent/HSlider.min.js?v=9.0.20240513.190539",
	ImageComponent : "build-config/build/bizviz.charting/components/singleValuedComponent/ImageComponent.min.js?v=9.0.20240513.190539",
	InfoButton : "build-config/build/bizviz.charting/components/singleValuedComponent/InfoButton.min.js?v=9.0.20240513.190539",
	Label : "build-config/build/bizviz.charting/components/singleValuedComponent/Label.min.js?v=9.0.20240513.190539",
	Legend : "build-config/build/bizviz.charting/components/singleValuedComponent/Legend.min.js?v=9.0.20240513.190539",
	NumericStepper : "build-config/build/bizviz.charting/components/singleValuedComponent/NumericStepper.min.js?v=9.0.20240513.190539",
	SemiGauge : "build-config/build/bizviz.charting/components/singleValuedComponent/SemiGauge.min.js?v=9.0.20240513.190539",
	SVGImage : "build-config/build/bizviz.charting/components/singleValuedComponent/SVGImage.min.js?v=9.0.20240513.190539",
	SVGShape : "build-config/build/bizviz.charting/components/singleValuedComponent/SVGShape.min.js?v=9.0.20240513.190539",
	TextBox : "build-config/build/bizviz.charting/components/singleValuedComponent/TextBox.min.js?v=9.0.20240513.190539",
	InputBox : "build-config/build/bizviz.charting/components/singleValuedComponent/InputBox.min.js?v=9.0.20240513.190539",
	Trend : "build-config/build/bizviz.charting/components/singleValuedComponent/Trend.min.js?v=9.0.20240513.190539",
	UrlButton : "build-config/build/bizviz.charting/components/singleValuedComponent/UrlButton.min.js?v=9.0.20240513.190539",
	InputButton : "build-config/build/bizviz.charting/components/singleValuedComponent/InputButton.min.js?v=9.0.20240513.190539",
	TabComponent : "build-config/build/bizviz.charting/components/singleValuedComponent/TabComponent.min.js?v=9.0.20240513.190539",
	VSlider : "build-config/build/bizviz.charting/components/singleValuedComponent/VSlider.min.js?v=9.0.20240513.190539",
	FilterChips : "build-config/build/bizviz.charting/components/singleValuedComponent/FilterChips.min.js?v=9.0.20240513.190539"
};
dGlobals.src_url_dashboardhome = {};
dGlobals.src_url_dashboardhome.prodJS = [
	"build-config/build/bizviz.charting/chartingBase.min.js?v=9.0.20240513.190539",
	"build-config/build/bizviz.charting/components/buttons/ExportPlugin.min.js?v=9.0.20240513.190539",
	"build-config/build/bizviz.charting/components/buttons/ExportToPPTButton.min.js?v=9.0.20240513.190539",
	"build-config/build/bizviz.framework/chartingFramework.min.js?v=9.0.20240513.190539",
	"build-config/build/bizviz.ext/chartingSDK.min.js?v=9.0.20240513.190539"
];
dGlobals.src_url_dashboardhome.devJS = [
	"src/bizviz.charting/Widget.js?v=9.0.20240513.190539",
	"src/bizviz.charting/components/Chart.js?v=9.0.20240513.190539",
	"src/bizviz.charting/components/DataGrid.js?v=9.0.20240513.190539",
	"src/bizviz.charting/components/Filter.js?v=9.0.20240513.190539",
	"src/bizviz.charting/components/buttons/ExportPlugin.js?v=9.0.20240513.190539",
	"src/bizviz.charting/components/buttons/ExportToPPTButton.js?v=9.0.20240513.190539",
	"src/bizviz.framework/Parser.js?v=9.0.20240513.190539",
	"src/bizviz.framework/DataManager.js?v=9.0.20240513.190539",
	"src/bizviz.framework/ServiceManager.js?v=9.0.20240513.190539",
	"src/bizviz.framework/GlobalVariableController.js?v=9.0.20240513.190539",
	"src/bizviz.framework/RendererController.js?v=9.0.20240513.190539",
	"src/bizviz.framework/FrameworkController.js?v=9.0.20240513.190539",
	"src/bizviz.framework/FrameworkComponents.js?v=9.0.20240513.190539",
	"src/bdbizviz.ext/UserScriptExecuter.js?v=9.0.20240513.190539",
	"src/bdbizviz.ext/BizVizDesignUserSDK.js?v=9.0.20240513.190539"
];

dGlobals.src_url_preview = {};
dGlobals.src_url_preview.prodJS = [
	"../../charting/build-config/build/bizviz.charting/chartingBase.min.js?v=9.0.20240513.190539",
	"../../charting/build-config/build/bizviz.charting/components/buttons/ExportPlugin.min.js?v=9.0.20240513.190539",
	"../../charting/build-config/build/bizviz.charting/chartingComponents.min.js?v=9.0.20240513.190539",
	"../../charting/build-config/build/bizviz.framework/chartingFramework.min.js?v=9.0.20240513.190539",
	"../../charting/build-config/build/bizviz.ext/chartingSDK.min.js?v=9.0.20240513.190539"
];
dGlobals.src_url_preview.devJS = [
	"../../charting/src/bizviz.charting/Widget.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/Chart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/buttons/ExportPlugin.js?v=9.0.20240513.190539",
		
	"../../charting/src/bizviz.charting/components/buttons/ExportToPPTButton.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/buttons/FilterSaver.js?v=9.0.20240513.190539",
	
	"../../charting/src/bizviz.charting/components/charts/AreaChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/BarChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/BubbleChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/BoxPlotChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/CandleStickChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/ChevronChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/CircumplexChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/ColumnStackChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/CustomChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/DecisionTreeChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/DecompositionChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/GroupBarChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/GroupColumnChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/HeatMapChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/HistogramChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/InvertedFunnelChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/KnowledgeGraphChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/KPITile.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/LineChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/MitoPlotChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/MixedChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/PieChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/ProgressChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/ProjectTimelineChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/PyramidChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/RoadMapChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/ScatteredPlotChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/SentimentPlotChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/SimpleFunnelChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/SparkLineChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/SpiderChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/SankeyChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/TimelineChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/TimeAreaChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/TimeColumnStackChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/TreeMapChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/TrellisChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/WaterfallChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/WordCloudChart.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/charts/NewWordCloudChart.js?v=9.0.20240513.190539",
		
	"../../charting/src/bizviz.charting/components/container/Rectangle.js?v=9.0.20240513.190539",

	"../../charting/src/bizviz.charting/components/DataGrid.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/datagrids/DynamicDataGrid.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/datagrids/SimpleDataGrid.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/datagrids/PagingDataGrid.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/datagrids/TreeGrid.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/datagrids/JExcelDataGrid.js?v=9.0.20240513.190539",
		
	"../../charting/src/bizviz.charting/components/Filter.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/filters/CheckboxFilter.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/filters/ComboFilter.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/filters/HierarchicalCombo.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/filters/ListFilter.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/filters/MultiSelectComboFilter.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/filters/RadioFilter.js?v=9.0.20240513.190539",
			
	"../../charting/src/bizviz.charting/components/maps/WorldMapChart.js?v=9.0.20240513.190539",
		
	"../../charting/src/bizviz.charting/components/singleValuedComponent/Bullet.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/singleValuedComponent/CheckList.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/singleValuedComponent/DataSearch.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/singleValuedComponent/DatePicker.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/singleValuedComponent/Gauge.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/singleValuedComponent/GuidedTour.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/singleValuedComponent/HSlider.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/singleValuedComponent/ImageComponent.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/singleValuedComponent/InfoButton.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/singleValuedComponent/Label.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/singleValuedComponent/Legend.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/singleValuedComponent/NumericStepper.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/singleValuedComponent/SemiGauge.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/singleValuedComponent/SVGImage.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/singleValuedComponent/SVGShape.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/singleValuedComponent/TextBox.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/singleValuedComponent/InputBox.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/singleValuedComponent/Trend.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/singleValuedComponent/UrlButton.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/singleValuedComponent/InputButton.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/singleValuedComponent/TabComponent.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/singleValuedComponent/VSlider.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.charting/components/singleValuedComponent/FilterChips.js?v=9.0.20240513.190539",
		
	"../../charting/src/bizviz.framework/Parser.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.framework/DataManager.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.framework/ServiceManager.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.framework/GlobalVariableController.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.framework/RendererController.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.framework/FrameworkController.js?v=9.0.20240513.190539",
	"../../charting/src/bizviz.framework/FrameworkComponents.js?v=9.0.20240513.190539",
		
	"../../charting/src/bdbizviz.ext/UserScriptExecuter.js?v=9.0.20240513.190539",
	"../../charting/src/bdbizviz.ext/BizVizDesignUserSDK.js?v=9.0.20240513.190539"
];
dGlobals.src_url_pluginDependency_JS = {
	WorldMapChart: ["src/bizviz.charting/components/resources/js/leaflet-src.min.js?v=9.0.20240513.190539",
		"src/bizviz.charting/components/resources/js/leaflet.provider.min.js?v=9.0.20240513.190539",
		"src/bizviz.charting/components/resources/js/Leaflet.MakiMarkers.min.js?v=9.0.20240513.190539",
		"src/bizviz.charting/components/resources/js/leaflet.markercluster-src.min.js?v=9.0.20240513.190539"],
	ProjectTimelineChart: ["src/bizviz.charting/components/resources/js/visTimeline.min.js?v=9.0.20240513.190539"],
	KnowledgeGraphChart: ["src/bizviz.charting/components/resources/js/visNetwork.min.js?v=9.0.20240513.190539"],
	TreeMapChart: ["src/bizviz.charting/components/resources/js/jquery.ui.treemap.min.js?v=9.0.20240513.190539"],
	ListFilter: ["src/bizviz.charting/components/resources/js/jquery.listswap.min.js?v=9.0.20240513.190539"],
	JExcelDataGrid: ["src/bizviz.charting/components/resources/js/jexcel.js?v=9.0.20240513.190539",
		"src/bizviz.charting/components/resources/js/jsuites.js?v=9.0.20240513.190539"]
};
dGlobals.src_url_pluginDependency_CSS = {
	WorldMapChart: ["src/bizviz.charting/components/resources/css/leaflet.min.css?v=9.0.20240513.190539"],
	ProjectTimelineChart: ["src/bizviz.charting/components/resources/css/visTimeline.min.css?v=9.0.20240513.190539"],
	ListFilter: ["src/bizviz.charting/components/resources/css/listswap.min.css?v=9.0.20240513.190539"],
	JExcelDataGrid: ["src/bizviz.charting/components/resources/css/jexcel.css?v=9.0.20240513.190539",
		"src/bizviz.charting/components/resources/css/jsuites.css?v=9.0.20240513.190539"]
};

dGlobals.src_url_requiredPlugin_devJS = [
	"src/bizviz.charting/components/resources/js/jquery.sparkline.js?v=9.0.20240513.190539",
	"src/bizviz.charting/components/resources/js/svg.js?v=9.0.20240513.190539",
	"src/bizviz.charting/components/resources/js/sha256.js?v=9.0.20240513.190539",
	"src/bizviz.charting/components/resources/js/xml2json.js?v=9.0.20240513.190539"
];
dGlobals.src_url_requiredPlugin_prodJS = [
	"src/bizviz.charting/components/resources/js/jquery.sparkline.min.js?v=9.0.20240513.190539",
	"src/bizviz.charting/components/resources/js/svg.min.js?v=9.0.20240513.190539",
	"src/bizviz.charting/components/resources/js/sha256.min.js?v=9.0.20240513.190539",
	"src/bizviz.charting/components/resources/js/xml2json.min.js?v=9.0.20240513.190539"
];