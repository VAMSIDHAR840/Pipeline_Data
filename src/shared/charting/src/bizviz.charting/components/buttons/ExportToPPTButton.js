/**
 * Copyright © 2015-2020 BDB (BizViz Technologies Pvt Ltd). All Rights Reserved
 * @File: ExportToPPTButton.js
 * @description Export component
 **/
function ExportToPPTButton(m_chartContainer, m_zIndex) {
	this.base = Widget;
	this.base();

	this.m_height = "";
	this.m_width = "";
	this.m_pptheading = "Heading";
	this.m_tooltip = "";
	this.m_chromecolor = "";
	this.m_label = "";
	this.m_mode = "ppt";
	this.m_exportwindow = true;
	this.m_pptsubheading = "SubHeading";
	this.m_filename = "";
	this.m_fontfamily = "";
	this.m_fontsize = "";
	this.m_color = "";
	this.m_fontweight = "";
	this.m_pptserviceurl = "//www.bdbizviz.com/PPT/Parser";
	this.m_fontstyle = "";
	this.m_isDiv = true;
	this.m_objectId = 0;
	this.m_chartRef;
	this.m_isIE = false;
	
	this.m_enhanceCheckbox = false;
	
	this.m_objectID = [];
	this.m_componentid;
	this.m_pdfformat = "a3";
	this.m_pdforientation = "p";
	this.m_borderradius = 0;
	this.m_exportallcompseperatelyinpdf = true;
	this.m_exportonlyvisiblecomp = false;

	this.m_chartContainer = m_chartContainer;
	this.m_zIndex = m_zIndex;
	this.m_cursortype = "pointer";
	this.svgCharts = ["timeline_chart", "scattered_plot_chart", "bar_chart", "pie_chart", "decisiontree_chart", "heat_map_chart", "world_map","group_bar_chart","mitoplot_chart","circumplex_chart", "svg_image", "svg_shape", "h_slider", "v_slider", "legend"];
	this.m_pdftype = "screenshot";
	this.m_pdfgridtype = "striped";
	this.m_pdftabularorientation = "l";
	this.m_pdffilterdetails = "false";
	this.m_pdfpages = "single";
	this.m_pdfheadingcolor = "#006684";
	this.m_pdfsubheadingcolor = "#f5f5f5 ";
	this.m_pdfheadingopacity = 1;
	this.m_pdfsubheadingopacity = 1;
	this.m_pdfhfontcolor = "#ffffff";
	this.m_pdfshfontcolor = "#000000";
	this.m_excelsheet = "multiple";
	this.m_excelsheetname = "Dashboard";
};
ExportToPPTButton.prototype = new Widget;

ExportToPPTButton.prototype.setProperty = function(chartJson) {
	this.ParseJsonAttributes(chartJson.Object, this);
	this.initCanvas();
};
ExportToPPTButton.prototype.initCanvas = function() {
	var temp = this;
	$("#draggableDiv" + temp.m_objectid).remove();
	this.initializeDraggableDivAndCanvas();
};
ExportToPPTButton.prototype.getObjectName = function() {
	return this.getObjectType();
};
ExportToPPTButton.prototype.ParseJsonAttributes = function(jsonObject, nodeObject) {
	this.chartJson = jsonObject;
	for (var key in jsonObject) {
		if (key == 'ExportPPTButton') {
			for (var exportPPTKey in jsonObject[key]) {
				this.setAttributeValueToNode(exportPPTKey, jsonObject[key], nodeObject);
			}
		} else {
			this.setAttributeValueToNode(key, jsonObject, nodeObject);
		}
	}
};
ExportToPPTButton.prototype.initializeDraggableDivAndCanvas = function(dashboardName, zindex) {
	this.setDashboardNameAndObjectId();
	this.createDraggableDiv(this.m_chartContainer, this.m_zIndex);
};
ExportToPPTButton.prototype.setDashboardNameAndObjectId = function() {
	this.m_objectId = this.m_objectid;
	if (this.m_objectid.split(".").length == 2)
		this.m_objectid = this.m_objectid.split(".")[1];
	this.m_componentid = "ExportDiv" + this.m_objectid;
};
ExportToPPTButton.prototype.draw = function() {
	this.drawObject();
};
ExportToPPTButton.prototype.drawObject = function() {
	this.init();
	this.drawChart();
	if(this.m_onafterrendercallback != ""){
		onAfterRender(this.m_onafterrendercallback);
	}
};
ExportToPPTButton.prototype.init = function() {
	this.m_filename = (this.m_filename == "") ? this.m_dashboardname : this.m_filename;
	/* When scaling is enabled and height got reduced to <14px, radius is set to 9px automatically : REASON?*/
	//this.setBorderRadius();
};
ExportToPPTButton.prototype.setBorderRadius = function() {
	var radius = (typeof InstallTrigger !== 'undefined') ? (this.m_borderradius) : (((this.m_borderradius > 15) && (this.m_height < 50)) ? 14 : this.m_borderradius);
	this.m_borderradius = (this.m_height >= 20) ? radius : (this.m_borderradius>0 ? 9 : 0);
};
ExportToPPTButton.prototype.drawChart = function() {
	this.createButtonDIv();
	//this.initMouseAndTouchEvent("#" + this.m_objectid);
	this.initMouseAndTouchEventSVC("#" + this.m_objectid);
};
ExportToPPTButton.prototype.createButtonDIv = function() {
	var temp = this;
	$("#" + temp.m_objectid).remove();
	var button = document.createElement('input');
	button.setAttribute('type', "button");
	button.setAttribute('id', temp.m_objectid);
	var padding = ((this.m_height - this.fontScaling(this.m_fontsize * 1) * 1.5)/2);
	$(button).css({
		"height": this.m_height + "px",
		"display": "block",
		"width": (this.m_width) + "px",
		"font": this.m_fontstyle + " " + this.m_fontweight + " " + this.fontScaling(this.m_fontsize) + "px " + selectGlobalFont(this.m_fontfamily),
		"background": convertColorToHex(this.m_chromecolor),
		"color": convertColorToHex(this.m_color),
		"border": "0px",
		"border-radius": this.m_borderradius + 'px',
		"padding": padding+"px 2px "+padding+"px 2px"
	});
	button.value = this.formattedDescription(this, this.m_label);
	$('#draggableDiv' + temp.m_objectid).append(button);
};

ExportToPPTButton.prototype.initMouseAndTouchEvent = function (comp) {
	if (!IsBoolean(this.m_designMode)) {
		var temp = this;
		this.checkToolTipDesc = this.updateToolTipInfo(this.m_tooltip);
		var mousemoveFn = function (e) {
			if (!temp.m_designMode && temp.m_tooltip != "" && temp.m_tooltip != " ") {
				e.stopPropagation();
				temp.removeToolTipDiv();
				var parentDiv = document.getElementById("draggablesParentDiv" + temp.m_dashboard.m_id);
				var scrollLeft =  parentDiv.scrollLeft;
				var scrollTop =  parentDiv.scrollTop;
				var offset = $(parentDiv).offset();
				var PageTop =  offset.top + $(parentDiv)[0].clientTop - $(parentDiv)[0].scrollTop;
				var PageLeft = offset.left + $(parentDiv)[0].clientLeft - $(parentDiv)[0].scrollLeft; 
				var offsetLeft = $(this)[0].offsetLeft;
				var offsetTop = $(this)[0].offsetTop;
				var divTop = e.pageY - PageTop - offsetTop + 5;
				var divLeft = e.pageX - PageLeft - offsetLeft + 5;
				var tooltipDiv = document.createElement("div");
				tooltipDiv.innerHTML = temp.checkToolTipDesc;
				tooltipDiv.setAttribute("id", "toolTipDiv");
				tooltipDiv.setAttribute("class", "settingIcon");
				tooltipDiv.setAttribute("placement", "bottom");
				//tooltipDiv.setAttribute("class", temp.m_objecttype + "ToolTipDiv");
				$(".draggablesParentDiv").append(tooltipDiv);
				
				/*var tooltipObjCss = $.extend(temp.getTooltipStyles(), {
					"top": divTop + "px",
					"left": divLeft + "px"
				});
				$(tooltipDiv).css(tooltipObjCss);*/
				
				var wd = temp.m_width * 1,
				ht = temp.m_height * 1;
				var tooltipObjCss = $.extend(temp.getTooltipStyles(), {
					"top": e.pageY - e.offsetY + ht  - PageTop - offsetTop - 11 + "px",
					"left": e.pageX - e.offsetX - PageLeft - offsetLeft + 10 + "px"
				});
				//"top": temp.m_top + ht  - PageTop - offsetTop - 11 + "px",
				//"left": temp.m_left  - PageLeft - offsetLeft + 10 + "px"
				$(tooltipDiv).css(tooltipObjCss);
				//var lt =  temp.m_left + (wd/2) - (tooltipDiv.offsetWidth/2) - PageLeft - offsetLeft +5+ "px";
				var lt =  e.pageX - e.offsetX + (wd/2) - PageLeft - (tooltipDiv.offsetWidth/2) - 8 + "px";
				$(tooltipDiv).css("left",lt);
				$(tooltipDiv).css("box-shadow","0 5px 15px -5px rgb(0 0 0 / 50%)");
				
				
				/** Adjust if going out of boundary **/
				if (divTop * 1 + 10 * 1 + $(tooltipDiv).height() * 1 > temp.m_dashboard.m_AbsoluteLayout.m_height*1 + scrollTop) {
					divTop = PageTop * 1 - 10 + scrollTop * 1 - $(tooltipDiv).height() * 1;
					$(tooltipDiv).css("top", divTop);
				}
				if (divLeft * 1 + 10 * 1 + $(tooltipDiv).width() * 1 > temp.m_dashboard.m_AbsoluteLayout.m_width*1 + scrollLeft) {
					divLeft = divLeft - $(tooltipDiv).width() * 1;
					$(tooltipDiv).css("left", divLeft);   
				}
			}
		};
		var mouseoutFn = function(e){
			temp.removeToolTipDiv();
		};
		var clickFn = function(e){
			try {
				if (IsBoolean(temp.m_exportwindow)) {
					/** creating dialog popup menu for export */
					temp.createPopupForExport(temp.m_mode);
				} else {
					eval("temp.ConvertDivToImageFor" + temp.m_mode + "();");
				}
			} catch (e) {
				console.log("error in export " + temp.m_mode + " !")
			}
			temp.handleOnChangeEvent();
		};
		var hoverFn = function(e){
			$(this).css("cursor", temp.m_cursortype);
		};
		var touchstartFn = function(e){
			e.stopImmediatePropagation();
			if (!temp.m_designMode && temp.m_tooltip != "" && temp.m_tooltip != " ") {
				if($(".draggablesParentDiv").find("#" + "toolTipDiv").length === 0 ){
					var parentDiv = document.getElementById("draggablesParentDiv" + temp.m_dashboard.m_id);
					var scrollLeft =  parentDiv.scrollLeft;
					var scrollTop =  parentDiv.scrollTop;
					var PageTop = e.originalEvent.touches[0].pageY; 
					var PageLeft = e.originalEvent.touches[0].pageX;
					var divTop = PageTop * 1 + scrollTop * 1 + 20 * 1 ;
					var divLeft = (((PageLeft * 1 + scrollLeft * 1) - 150) < 0) ? (PageLeft * 1 + scrollLeft * 1) : (PageLeft * 1 + scrollLeft * 1) - 160;
					var tooltipDiv = document.createElement("div");
					tooltipDiv.innerHTML = temp.checkToolTipDesc;
					tooltipDiv.setAttribute("id", "toolTipDiv");
					$(".draggablesParentDiv").append(tooltipDiv);
					var tStyles = $.extend(temp.getTooltipStyles(), {
						"top": divTop + "px",
						"left": divLeft + "px"
					});
					$(tooltipDiv).css(tStyles);
					
					/** Adjust if going out of boundary **/
					if (divTop * 1 + 20 * 1 + $(tooltipDiv).height() * 1 > temp.m_dashboard.m_AbsoluteLayout.m_height + scrollTop) {
						divTop = PageTop * 1 - 20 + scrollTop * 1 - $(tooltipDiv).height() * 1;
						$(tooltipDiv).css("top", divTop);
					}
					if (divLeft * 1 + 10 * 1 + $(tooltipDiv).width() * 1 > temp.m_dashboard.m_AbsoluteLayout.m_width + scrollLeft) {
						divLeft = PageTop * 1 - 10 + scrollLeft * 1 - $(tooltipDiv).width() * 1;
						$(tooltipDiv).css("left", divLeft);
					}
				}else{
					temp.removeToolTipDiv();
				}
			}
		};
		
		if ("ontouchstart" in document.documentElement) {
			/** captures touch event on container div **/
			$("#draggableDiv" + temp.m_objectid).bind("touchstart", function(e) {
				e.stopImmediatePropagation();
				if($("." + temp.m_objecttype + "ToolTipDiv").length){
					mouseoutFn.bind($(comp))(e);
				}else{
					touchstartFn.bind(this)(e);
				}
				clickFn.bind(this)(e);
			}).bind("touchend", function(e) {
				/** Do Nothing **/
			});
		}else{
			$(comp).click(function (e) {
				mouseoutFn.bind(this)(e);
				clickFn.bind(this)(e);
			})
			.hover(function (e) {
				hoverFn.bind(this)(e);
			})
			.mousemove(function (e) {
				mousemoveFn.bind(this)(e);
			})
			.mouseout(function (e) {
				mouseoutFn.bind(this)(e);
			});
		}
		
		/** captures swipe events on division **/
		$("#draggableDiv" + temp.m_objectid).on("swipeleft", function(e) {
			onSwipeLeft(temp, e);
		}).on("swiperight", function(e) {
			onSwipeRight(temp, e);
		}).on("mousewheel", function(e) {
			temp.hideToolTip();
		});

		$(".draggablesParentDiv").on("scroll", function(e) {
			temp.hideToolTip();
		});
		$("#WatermarkDiv").on("scroll", function(e) {
			temp.hideToolTip();
		});
	}
};
ExportToPPTButton.prototype.createPopupForExport = function(mode) {
	var boxFirstInnerDiv = document.createElement("div"); //creation of title div
	$(boxFirstInnerDiv).css("height", "10%");
	var heading = document.createElement("div");
	//$(heading).css("margin", "5px");
	$(heading).css({
	    "margin": "0px 5px 5px 25px",
	    "text-align": "left",
	    "font-weight": "600",
	    "color": "#434344"
	});
	var title = document.createTextNode("Select mode and click on download");
	$(title).css({
		"font-style": this.m_fontstyle,
		"font-weight": this.m_fontweight,
		"font-size": this.fontScaling(this.m_fontsize) + "px",
		"font-family": selectGlobalFont(this.m_fontfamily)
	});
	heading.appendChild(title);
	boxFirstInnerDiv.appendChild(heading); //adding heading to firstinnerdiv
	//this.bvzxButton = this.createPDFExcelButton("getBVZX", "Bvzx"); // creation of BVZX Button
	this.excelButton = this.createPDFExcelButton("getEXCEL", "Excel"); // creation of EXCEL Button
	this.pdfButton = this.createPDFExcelButton("getPDF", "PDF"); // creation of PDF Button
	this.pptButton = this.createPDFExcelButton("getPPT", "PPT"); // creation of PPT Button
	this.screenshotButton = this.createPDFExcelButton("getSCREENSHOT", "PNG"); // creation of SCREENSHOT Button
	this.printButton = this.createPDFExcelButton("getPRINT", "Print"); // creation of SCREENSHOT Button
	//boxFirstInnerDiv.appendChild(this.bvzxButton); //adding all buttons to firstinnerdiv
	if(this.m_showexcel){
	boxFirstInnerDiv.appendChild(this.excelButton);
	}
	if(this.m_showpdf){
	boxFirstInnerDiv.appendChild(this.pdfButton);
	}
	if(this.m_showppt){
	boxFirstInnerDiv.appendChild(this.pptButton);
	}
	if(this.m_showpng){
	boxFirstInnerDiv.appendChild(this.screenshotButton);
	}
	if(this.m_showprint){
	boxFirstInnerDiv.appendChild(this.printButton);
	}
	var pop = this.mainDiv(); // creation of maindiv for dialog popup
	pop.appendChild(boxFirstInnerDiv); // adding firstinnerdiv to maindiv
	var transparentDiv = document.createElement("div"); // creation of transparentdiv for secondinnerdiv in case of pdf & excel
	transparentDiv.setAttribute("id", "transparentDiv");
	$(transparentDiv).css({
		"background": "#ffffff",
		"height": 70 + "%",
		"width": 100 + "%",
		//"padding": "10px"
		"padding": "20px"
	});
	pop.appendChild(transparentDiv); // adding transparentDiv to maindiv
	var boxThirdInnerDiv = this.createDownloadcancel(); // creation of thirdinnerdiv for download and cancel buttons
	pop.appendChild(boxThirdInnerDiv); // adding thirdinnerdiv to maindiv
	$(boxThirdInnerDiv).css("margin-left", "10%");
	$(pop).dialog({
		title: 'Export Window',
		closed: false,
		cache: false,
		modal: true,
		draggable: false,
		position: {
            my: "center",
            at: "center",
            of: window
        },
		onClose: function() {
			$('#dialogdiv').dialog("destroy");
		},
	});
	$(".window").css({	
		"background" : "#FFFFFF",	
		"border-radius" : "8px 8px 8px 8px",	
	});	
	$(".window-header").css({	
		"padding":"20px"	
	});
	$(".panel-title").css({
//		"background-color": this.m_chromecolor,	
		"background": "transparent",	
		"text-align": "left",	
		"color": "#434344",	
		"padding": "5px",	
		"font-weight": "bolder",	
		"font-size":this.fontScaling(25) + "px",	
		"font-style": this.m_fontstyle,	
	//	"font-weight": this.m_fontweight,	
	//	"font-size": this.fontScaling(this.m_fontsize) + "px",	
		"font-family": selectGlobalFont(this.m_fontfamily)
	});
	$(".panel-tool").css({
		"height": "21px",
		"width": "26px",
		"margin": "-14px 3px 0px 0px"
	});
	$(".panel-tool a").css("vertical-align", "middle");
	$("dialogdiv .panel-header, .panel-body").css({
		"font-style": this.m_fontstyle,
		"font-weight": this.m_fontweight,
		"font-size": this.fontScaling(this.m_fontsize) + "px",
		"font-family": selectGlobalFont(this.m_fontfamily),
		"border-style": "none"
	});
	this.downloadFile();
};
/** @description method will create firstinnerdiv mode buttons **/
ExportToPPTButton.prototype.createPDFExcelButton = function(id, value) {
	var Button = document.createElement('input');
	Button.type = "button";
	Button.setAttribute('id', id);
	Button.setAttribute('class', 'mainbutton');
	Button.value = value;
	$(Button).css({
		"font": "normal" + " " + "normal" + " " + 15 * this.minWHRatio() + "px " + selectGlobalFont(this.m_fontfamily),	
		"width": "15%",	
//		"height": "25px",	
		"height": "32px",	
		"cursor": this.m_cursortype,	
		"border": "hidden",	
//		"box-shadow": "0 2px 2px 0 rgba(0,0,0,0.14), 0 1px 5px 0 rgba(0,0,0,0.12), 0 3px 1px -2px rgba(0,0,0,0.2)",	
		"box-shadow": "#00000029 0px 3px 6px",	
		"display": "inline-block",	
		"text-align": "center",	
		"outline": "none",	
//		"background": (this.m_mode == value.toLowerCase()) ? "#517ec6" : "#607d8b",	
		"background": (this.m_mode == value.toLowerCase()) ? "#0D78BF" : "#4B4B4B",	
		"color": "#fff",	
//		"margin": "0px 2px",	
		"margin": "20px 8px",	
		"border-radius": "4px 4px 4px 4px"
	});
	return Button;
};
/** @description method will create tab mode buttons for dashboard components and data services **/
ExportToPPTButton.prototype.createTabButtons = function(id, value) {
	var Button = document.createElement('input');
	Button.type = "button";
	Button.setAttribute('id', id + this.m_objectid);
	Button.setAttribute('class', 'tabbutton');
	Button.value = value;
	$(Button).css({
			"font": "normal" + " " + "normal" + " " + 20 * this.minWHRatio() + "px " + selectGlobalFont(this.m_fontfamily),	
			"width": "49%",	
//			"height": "25px",	
			"height": "45px",	
			"cursor": this.m_cursortype,	
			"border": "none",	
			"display": "inline-block",	
			"text-align": "center",	
			"outline": "none",	
			"background": "#ffffff",	
			"color": "#000000",	
		    "border-radius": "2px",	
		    "-webkit-font-smoothing": "antialiased",	
		    //"box-shadow": "rgba(0, 0, 0, 0.14) 0px 0px 2px 0px, rgba(0, 0, 0, 0.01) 0px 0px 0px 1px"
	});
	return Button;
};
/** @description method will create pop div for dialog **/
ExportToPPTButton.prototype.mainDiv = function() {
	var dialogdiv = document.createElement('div');
	dialogdiv.id = "dialogdiv";
	var width = (!IsBoolean(this.m_designMode) && this.m_dashboard.m_AbsoluteLayout.m_layouttype == "MobileLayout") ? "90%" : "704px";
	$(dialogdiv).css({
		"width": width,	
		"height": "auto",	
		"padding": "0px",	
		"border-radius": "8px",	
		"top": "100px",	
		"background": "#FFFFFF",	
		//"box-shadow": "#00000029 0px 6px 16px"
	});
	return dialogdiv;
};
/** @description method will create secondinnerdiv with all components names **/
ExportToPPTButton.prototype.addChartTitlesToDiv = function() {
	var boxSecondInnerDiv = document.createElement("div");
	boxSecondInnerDiv.setAttribute("id", "boxSecondInnerDiv");
	$(boxSecondInnerDiv).css({
		"background": "#ffffff",
		"max-height": "250px",
		"width": 100 + "%",
		"border-radius": "5px",
		"overflow": "auto",
		"padding":"20px"
	})
	var tableDiv = document.createElement("table");
	tableDiv.id = "exporttabledataDiv";
	$(tableDiv).css({
		"border-spacing": "10px",
		"float": "left"
	});
	$(boxSecondInnerDiv).append(tableDiv);
	this.tableDiv = tableDiv;

	var childDiv = this.createRow("AllOBJECT");
	childDiv.innerHTML = "Select All";
	childDiv.htmlFor = "AllOBJECT";
	$(childDiv).css({"font-weight": "bolder"});
	for (var k = 0; k < this.m_dashboard.m_widgetsArray.length; k++) {
		if (this.m_dashboard.m_widgetsArray[k].m_objecttype == "chart" || this.m_dashboard.m_widgetsArray[k].m_objecttype == "datagrid" || this.m_dashboard.m_widgetsArray[k].m_objecttype == "funnel" || this.m_dashboard.m_widgetsArray[k].m_objecttype == "scorecard") {
			// added if/else conditions for showing repeater charts in export window for the token BDD-725
			if (this.m_dashboard.m_widgetsArray[k].m_repeaterCharts !== undefined && this.m_dashboard.m_widgetsArray[k].m_repeaterCharts.length > 0) {
				for(var i = 0; i < this.m_dashboard.m_widgetsArray[k].m_repeaterCharts.length; i++) {
					var row = this.createRow(this.m_dashboard.m_widgetsArray[k].m_repeaterCharts[i].m_objectid, "first");
					var compTitle = this.m_dashboard.m_widgetsArray[k].m_repeaterCharts[i].formattedDescription(this.m_dashboard.m_widgetsArray[k].m_repeaterCharts[i], this.m_dashboard.m_widgetsArray[k].m_repeaterCharts[i].m_title.m_description);
					row.innerHTML = compTitle + " [" +this.m_dashboard.m_widgetsArray[k].m_repeaterCharts[i].m_objectname + "]";
					row.htmlFor = this.m_dashboard.m_widgetsArray[k].m_repeaterCharts[i].m_objectid;
				}
			} else {
				if(IsBoolean(this.m_dashboard.m_widgetsArray[k].m_enablehtmlformate.title)){
					var tempDiv = document.createElement("div");
					tempDiv.innerHTML = this.m_dashboard.m_widgetsArray[k].m_title.m_formattedDescription;
					var compTitle = tempDiv.textContent;
				} else {
					var compTitle = (this.m_dashboard.m_widgetsArray[k].m_objecttype !== "scorecard") ? this.m_dashboard.m_widgetsArray[k].m_title.m_formattedDescription : this.m_dashboard.m_widgetsArray[k].m_title1.m_formattedDescription;
					compTitle = this.m_dashboard.m_widgetsArray[k].formattedDescription(this.m_dashboard.m_widgetsArray[k], compTitle);
				}
				/* Added this condition bcz component should not export if data is not loaded*/
				if(this.m_dashboard.m_widgetsArray[k].m_fieldsJson !== ""){
				var row = this.createRow(this.m_dashboard.m_widgetsArray[k].m_objectid, "first");
				row.innerHTML = compTitle + " [" +this.m_dashboard.m_widgetsArray[k].m_objectname + "]";
				row.htmlFor = this.m_dashboard.m_widgetsArray[k].m_objectid;
				}
			}
		}
	}
	return boxSecondInnerDiv;
};
/** @description method will create div for data services tab**/
ExportToPPTButton.prototype.createDataServicesDiv = function() {
	var dataServiceDiv = document.createElement("div");
	dataServiceDiv.setAttribute("id", "dataServiceDiv");
	$(dataServiceDiv).css({
		"background": "#ffffff",
		"max-height": "250px",
		"width": 100 + "%",
		"border-radius": "5px",
		"overflow": "auto"
	})
	
	var dataConnectorsDiv = document.createElement("div");
	dataConnectorsDiv.setAttribute("id", "dataConnectorsDiv");
	dataConnectorsDiv.style.paddingTop = "10px";
	var nameDiv = document.createElement("div");
	nameDiv.innerHTML = "Data Connectors";
	$(nameDiv).css({
		"width": "30%",
		"height": "25px",
		"color": "#000000",
		"display": "inline-block",
		"text-align": "center"
	});
	dataConnectorsDiv.appendChild(nameDiv);
	dataServiceDiv.appendChild(dataConnectorsDiv);
	this.getDataSourceList(); // will call service on intial load for data connectors
	return dataServiceDiv;
};

/** @description method will set data connectors details on intial load of dropdown**/
ExportToPPTButton.prototype.getDataSourceList = function() {
	var temp = this;
	// service intializaton for getting data connectors
	var url = req_url.designer.getDatasourceList;
	var reqData = {};
	reqData["from"] = 0;
	reqData["rows"] = 9999;
	var
	requestSuccessFn = function(respData, success) {
		respData = getDecryptedResponse(respData);
    	if (respData) {
    		var resp = respData.dataSources;
            if (resp && resp.success) {
                temp.setDataConnectorsList(respData);
             	alertPopUpModal({ type: "success", message: "Data connectors loaded successfully", timeout: '3000' });
            }
    	}
    },
    requestFailedFn = function(data_gws, success) {
     	alertPopUpModal({ type: "error", message: "Failed to load Data connectors", timeout: '3000' });
    };
    showLoader();
	this.webServiceCall(url, reqData, requestSuccessFn, requestFailedFn);	
};
/** @description method will set data connectors details base on service response**/
ExportToPPTButton.prototype.setDataConnectorsList = function(respData) {
    this.dataConnectorsList = respData.dataSources.dataSourcesList;
    this.drawDataConnectorsList();
};
/** @description method will draw data connectors div **/
ExportToPPTButton.prototype.drawDataConnectorsList = function() {
	var temp = this;
	var dataConnDropDown = document.createElement("SELECT");
	dataConnDropDown.id = "dataConnectorsSelectBoxId" + this.m_objectid;
	$(dataConnDropDown).css({	
		"width": "70%",
		"height": "25px",
		"color": "#000000",
		"text-align": "center",
		"display": "inline-block",
		"border": "1px solid #c2c2c2"
	});
	for (var i = 0; i < this.dataConnectorsList.length; i++) {
		var op = document.createElement("option");
		op.style.cursor = this.m_cursortype;
		op.value = this.dataConnectorsList[i].dataSourceID;
		op.text = this.dataConnectorsList[i].dataSourceName;
		op.selectedIndex = 0;
		this.selectedDataConnectorId = this.dataConnectorsList[0].dataSourceID;
		dataConnDropDown.appendChild(op);
	}
	
	dataConnDropDown.onchange = function () {
		    // update the selected data connector id and draw dataserivce dropdown.
			temp.selectedDataConnectorId = this.value;
			temp.getDataServicesList(this.value);
		};
	$('#dataConnectorsDiv').append(dataConnDropDown);
	this.drawServicesWindow(this.dataConnectorsList[0].dataSourceID);
};

/** @description method will draw data services div **/
ExportToPPTButton.prototype.drawServicesWindow = function(dataSourceID) {
	var queryServicesDiv = document.createElement("div");
	queryServicesDiv.setAttribute("id", "queryServicesDiv");
	queryServicesDiv.style.paddingTop = "10px";
	var serviceNameDiv = document.createElement("div");
	serviceNameDiv.innerHTML = "Data Services";
	$(serviceNameDiv).css({
		"width": "30%",
		"height": "25px",
		"color": "#000000",
		"display": "inline-block",
		"text-align": "center"
	});
	queryServicesDiv.appendChild(serviceNameDiv);
	$('#dataServiceDiv').append(queryServicesDiv);
	this.getDataServicesList(dataSourceID);
};
/** @description method will set data service id details base on service response**/
ExportToPPTButton.prototype.setQueryServicesList = function(respData) {
    this.queryServicesList = respData.queryServices.queryServicesList;
    this.drawQueryServicesList();
};
/** @description method will draw data services div **/
ExportToPPTButton.prototype.drawQueryServicesList = function() {
	var temp = this;
	$("#queryServiceSelectBoxId" + temp.m_objectid).remove();
	var queryServiceDropDown = document.createElement("SELECT");
	queryServiceDropDown.id = "queryServiceSelectBoxId" + this.m_objectid;
	$(queryServiceDropDown).css({	
		"width": "70%",
		"height": "25px",
		"color": "#000000",
		"text-align": "center",
		"display": "inline-block",
		"border": "1px solid #c2c2c2"
	});
	for (var i = 0; i < this.queryServicesList.length; i++) {
		var op = document.createElement("option");
		op.style.cursor = this.m_cursortype;
		op.value = this.queryServicesList[i].serviceId;
		op.text = this.queryServicesList[i].queryName;
		op.selectedIndex = i;
		this.selecteddataServiceId = this.queryServicesList[0].serviceId;
		queryServiceDropDown.appendChild(op);
	}
	
	queryServiceDropDown.onchange = function () {
	    // update the selected data service id
		temp.selecteddataServiceId = this.value;
	};
	$('#queryServicesDiv').append(queryServiceDropDown);
};

ExportToPPTButton.prototype.getDataServicesList = function(dataSourceID) {
	var temp = this;
	// service intializaton for getting data services
	var url = req_url.designer.listQueryServices,
	reqData = {};
	reqData["from"] = 0;
	reqData["rows"] = 9999;
	reqData["dataSourceID"] = dataSourceID;
	var
	requestSuccessFn = function(respData, success) {
		respData = getDecryptedResponse(respData);
    	if (respData) {
    		var resp = respData.queryServices;
            if (resp && resp.success) {
                temp.setQueryServicesList(respData);
             	alertPopUpModal({ type: "success", message: "Data services loaded successfully", timeout: '3000' });
            }
    	}
    },
    requestFailedFn = function(data_gws, success) {
     	alertPopUpModal({ type: "error", message: "Failed to load  Data services", timeout: '3000' });
    };
    showLoader();
	this.webServiceCall(url, reqData, requestSuccessFn, requestFailedFn);
};

/** @description method will create each row checkbox and label **/
ExportToPPTButton.prototype.createRow = function(id, value) {
	var tableRowData = document.createElement("tr");
	var checkboxbuttonData = document.createElement("td");
	$(checkboxbuttonData).css({
		"width": (200 * this.minWHRatio()) * .3 + "px",
		"text-align": "center"
	});
	var checkboxbutton = this.createCheckBoxButton(id, value);
	checkboxbuttonData.appendChild(checkboxbutton);
	tableRowData.appendChild(checkboxbuttonData);

	var label = document.createElement("label");
	$(label).css({
		"width": (450 * this.minWHRatio()) * .7 + "px",
		"text-align": "left",
		"display": "inherit",
		"color": "#434344",
		"vertical-align": "middle",
		"font": "normal" + " " + "normal" + " " + 17 * this.minWHRatio() + "px " + selectGlobalFont(this.m_fontfamily),
		"cursor": this.m_cursortype
	});
	tableRowData.appendChild(label);
	var exporttabledataDiv = this.tableDiv;
	$(exporttabledataDiv).append(tableRowData);

	return label;
};
ExportToPPTButton.prototype.createCheckBoxButton = function(id, value) {
	var checkboxbutton = document.createElement("input");
	checkboxbutton.setAttribute("type", "checkbox");
	checkboxbutton.setAttribute("name", "checkboxbutton");
	checkboxbutton.setAttribute("id", id);
	checkboxbutton.setAttribute("class", value + " cr-checkbox");
	
	if(this.m_enhanceCheckbox)
	checkboxbutton.setAttribute("class", value + " option-input-cr cr-checkbox");
	$(checkboxbutton).css({"margin": "auto"});
	return checkboxbutton;
};
/** @description method will create thirdinnerdiv for download and cancel buttons **/
ExportToPPTButton.prototype.createDownloadcancel = function() {
	var boxThirdInnerDiv = document.createElement("div");
	$(boxThirdInnerDiv).css({
		"background": "#ffffff",
		"height": 20 + "%",
		"width": 80 + "%",
	});
	var checkboxnewdiv = document.createElement("div");
	checkboxnewdiv.setAttribute("id", "usetittlediv");
	$(checkboxnewdiv).css({
		"width": 90 + "%",
		"color": "#434344",
		"font-size": this.fontScaling("20") + "px"
	});
	var checkbox2 = document.createElement("input");
	checkbox2.type = "checkbox";
	checkbox2.id = "usetitles";
	checkbox2.setAttribute("class", "cr-checkbox");
	
	if(this.m_enhanceCheckbox)
	checkbox2.setAttribute("class", "option-input-cr cr-checkbox");
	var label = document.createElement("label");
	label.innerHTML = "Use chart title as sheet name";
	label.htmlFor = "usetitles";
	$(label).css({
		"vertical-align": "middle",
	//	"margin-left": "6px",
		"margin-left": "15px",
		"cursor": this.m_cursortype
	});
	checkboxnewdiv.appendChild(checkbox2);
	checkboxnewdiv.appendChild(label);
	this.downloadButton = this.createDownloadButton("getdownload", "Download");
	this.cancelButton = this.createCancelButton("getcancel", "Cancel");
	boxThirdInnerDiv.appendChild(checkboxnewdiv);
	boxThirdInnerDiv.appendChild(this.downloadButton);
	boxThirdInnerDiv.appendChild(this.cancelButton);
	$(checkboxnewdiv).css({
		"margin-left": "-43px",
		//"margin-top": "1%",
		"position": "absolute"
	});
	return boxThirdInnerDiv;
};
/** @description method will create download button **/
ExportToPPTButton.prototype.createDownloadButton = function(id, value) {
	var Button = document.createElement('input');
	Button.type = "submit";
	Button.setAttribute('id', id);
	Button.value = value;
	$(Button).css({
		"font": "normal" + " " + "normal" + " " + 16 * this.minWHRatio() + "px " + selectGlobalFont(this.m_fontfamily),
		"padding": "7px",
		"box-shadow": "0 2px 2px 0 rgba(0,0,0,0.14), 0 1px 5px 0 rgba(0,0,0,0.12), 0 3px 1px -2px rgba(0,0,0,0.2)",
		"cursor": this.m_cursortype,	
		"border": "hidden",	
		"width": "106px",	
		"display": "inline-block",	
		"text-align": "center",	
//		"background": "#2ecc71",	
		"background": "#0D78BF",	
		"color": "#fff",	
		"margin-left": "2px",	
		"margin-top": "35px",	
		"margin-bottom": "20px",	
		"border-radius": "4px 4px 4px 4px"
	});
	return Button;
};
/** @description method will create cancel button **/
ExportToPPTButton.prototype.createCancelButton = function(id, value) {
	var Button = document.createElement('input');
	Button.type = "button";
	Button.setAttribute('id', id);
	Button.value = value;
	$(Button).css({
		"font": "normal" + " " + "normal" + " " + 16 * this.minWHRatio() + "px " + selectGlobalFont(this.m_defaultfontfamily),
		"padding": "7px",
	//	"box-shadow": "0 2px 2px 0 rgba(0,0,0,0.14), 0 1px 5px 0 rgba(0,0,0,0.12), 0 3px 1px -2px rgba(0,0,0,0.2)",
		"box-shadow": "#00000029 0px 3px 6px", 	
		"width": "106px",	
		"cursor": this.m_cursortype,	
		"border": "hidden",	
		"display": "inline-block",	
		"text-align": "center",	
//		"background": "#f89406",	
		"background": "#FFFFFF",	
		"color": "#434344",	
		"margin-left": "30px",	
		"border-radius": "4px 4px 4px 4px"
	});
	return Button;
};
/** @description method will download file based on mode selection and components**/
ExportToPPTButton.prototype.downloadFile = function() {
	var temp = this;
	var downloadtypeid = this.m_mode;
	this.isDataServicesWindow = false;
	this.isDataConnectorsLoaded = false;
	// creating dashboard components and data connections Tab
	var boxTabsDiv = document.createElement("div");
	boxTabsDiv.setAttribute("id", "boxTabsDiv");
	$(boxTabsDiv).css({"padding" : "0px 30px"});
	this.dashboardCompButton = this.createTabButtons("getDBComponents", "Dashboard Components");
	this.connectorsButton = this.createTabButtons("getServices", "Data Services");
	boxTabsDiv.appendChild(this.dashboardCompButton);
	if(this.m_showdataservices){
	boxTabsDiv.appendChild(this.connectorsButton);
	}
	$('#transparentDiv').append(boxTabsDiv);
	$("#getDBComponents" + temp.m_objectid).addClass("filterSaver-selectedBtn");
	
	var chartTitlesDiv = temp.addChartTitlesToDiv();
	$('#transparentDiv').append(chartTitlesDiv);
	$("#usetittlediv").hide();
	if (this.m_mode == "bvzx" || this.m_mode == "ppt" || this.m_mode == "screenshot") {
		$("#boxSecondInnerDiv").hide();
	}
	if (this.m_mode == "bvzx" || this.m_mode == "ppt" || this.m_mode == "screenshot" || this.m_mode == "pdf") {
		$("#boxTabsDiv").hide();
		$("#dataServiceDiv").hide();
	}
	if (this.m_mode == "excel") {
		$("#usetittlediv").show();
	}
	$(this.bvzxButton).click(function() {
		downloadtypeid = "bvzx";
		$("#boxSecondInnerDiv").hide();
		$("#boxTabsDiv").hide();
		$("#usetittlediv").hide();
		$('.mainbutton').css("background", "#4B4B4B");
		$(this).css("background", "#0D78BF");
	});
	$(this.excelButton).click(function() {
		downloadtypeid = "excel";
		$("#boxSecondInnerDiv").show();
		$("#boxTabsDiv").show();
		$("#usetittlediv").show();
		$('.mainbutton').css("background", "#4B4B4B");
		$(this).css("background", "#0D78BF");
	});
	$(this.pdfButton).click(function() {
		downloadtypeid = "pdf";
		$("#boxTabsDiv").hide();
		$("#dataServiceDiv").hide();
		$("#usetittlediv").hide();
		$("#boxSecondInnerDiv").show();
		$('.mainbutton').css("background", "#4B4B4B");
		$(this).css("background", "#0D78BF");
	});
	$(this.pptButton).click(function() {
		downloadtypeid = "ppt";
		$("#boxSecondInnerDiv").hide();
		$("#boxTabsDiv").hide();
		$("#dataServiceDiv").hide();
		$("#usetittlediv").hide();
		$('.mainbutton').css("background", "#4B4B4B");
		$(this).css("background", "#0D78BF");
	});
	$(this.screenshotButton).click(function() {
		downloadtypeid = "screenshot";
		$("#boxSecondInnerDiv").hide();
		$("#boxTabsDiv").hide();
		$("#dataServiceDiv").hide();
		$("#usetittlediv").hide();
		$('.mainbutton').css("background", "#4B4B4B");
		$(this).css("background", "#0D78BF");
	});
	$(this.printButton).click(function() {
		downloadtypeid = "print";
		$("#boxSecondInnerDiv").hide();
		$("#boxTabsDiv").hide();
		$("#dataServiceDiv").hide();
		$("#usetittlediv").hide();
		$('.mainbutton').css("background", "#4B4B4B");
		$(this).css("background", "#0D78BF");
	});
	$(this.dashboardCompButton).click(function() {
		temp.isDataServicesWindow = false;
		$("#dataServiceDiv").hide();
		$("#boxSecondInnerDiv").show();
		$("#usetittlediv").show();
		$('.tabbutton').removeClass("filterSaver-selectedBtn");
	    $(this).addClass("filterSaver-selectedBtn");
	});
	$(this.connectorsButton).click(function() {
		$("#boxSecondInnerDiv").hide();
		$("#dataServiceDiv").show();
		$("#usetittlediv").hide();
		$('.tabbutton').removeClass("filterSaver-selectedBtn");
	    $(this).addClass("filterSaver-selectedBtn");
	    temp.isDataServicesWindow = true;
		if(!IsBoolean(temp.isDataConnectorsLoaded)){
			var ServicesDiv = temp.createDataServicesDiv();
		}
		temp.isDataConnectorsLoaded = true;
		$('#transparentDiv').append(ServicesDiv);
	});
	var componentsIDS = new Array();
	$("input[name='checkboxbutton']").each(function() {
		$(this).attr('checked', "checked");
		componentsIDS.push((this.id));
	});
	$('#AllOBJECT').on('click', function() {
		if (this.checked) {
			$('.first').each(function() {
				this.checked = true;
				componentsIDS.push(this.id);
			});
		} else {
			$('.first').each(function() {
				componentsIDS.length = 0;
				this.checked = false;
			});
		}
	});
	$('.first').on('click', function() {
		if ($(this).is(':checked')) {
			componentsIDS.push(this.id);
		} else {
			if (componentsIDS.indexOf(this.id) > -1) {
				var indx = componentsIDS.indexOf(this.id);
				componentsIDS.splice(indx, 1);
			}

			if ($('.first:checked').length == $('.first').length) {
				$('#AllOBJECT').prop('checked', true);

			} else {
				$('#AllOBJECT').prop('checked', false);

			}
		}
	});
	var useTitle = false;
	$('#usetitles').on('click', function() {
		if (this.checked) {
			useTitle = true;
		} else {
			useTitle = false;
		}
	});
	$(this.downloadButton).click(function() {
		switch (downloadtypeid) {
	    case "bvzx":
	        $('#dialogdiv').dialog("destroy");
	        temp.ConvertDivToImageForbvzx();
	        break;
	    case "ppt":
	        $('#dialogdiv').dialog("destroy");
	        temp.ConvertDivToImageForppt();
	        break;
	    case "screenshot":
	        $('#dialogdiv').dialog("destroy");
	        temp.ConvertDivToImageForscreenshot();
	        break;
	    case "pdf":
	        $('#dialogdiv').dialog("destroy");
	        temp.ConvertDivToImageForpdf(componentsIDS);
	        break;
	    case "excel":
	        if (!IsBoolean(temp.isDataServicesWindow)) {
	            $('#dialogdiv').dialog("destroy");
	            temp.ConvertDivToImageForexcel(componentsIDS, useTitle);
	        } else {
	            temp.downloadServiceData(temp.selecteddataServiceId);
	        }
	        break;
	    case "print":
	        $('#dialogdiv').dialog("destroy");
	        temp.ConvertDivToImageForprint();
	        break;
	    default:
	        // Do nothing
	        break;
	}
	});
	$(this.cancelButton).click(function() {
		$('#dialogdiv').dialog("destroy");
	});
};
ExportToPPTButton.prototype.handleOnChangeEvent = function() {
	var fieldNameValueMap = {};
	var fieldname = (this.m_fieldname == "" || this.m_fieldname == undefined) ? "Value" : this.m_fieldname;
	fieldNameValueMap[fieldname] = this.m_fieldvalue;
	this.updateDataPoints(fieldNameValueMap);
};

ExportToPPTButton.prototype.getExportPPTServieURL = function() {
	var url = req_url.designer.dashboardPPTService;
	return (url) ? url : this.m_pptserviceurl;
};

ExportToPPTButton.prototype.getDashboardObject = function() {
//	if (isIE = /*@cc_on!@*/ false || !!document.documentMode) { // If Internet Explorer
//		this.m_isIE = true;
//		return document.body;
//	} else if (isFirefox = typeof InstallTrigger !== 'undefined') { // If Firefox
//		this.m_isIE = true;
//		return document.body;
//	} else if ((/Edge\/12./i.test(navigator.userAgent))) { // IF Edge
//		return document.body;
//	}else{
//		var temp = this;
//		return $("#" + temp.m_chartContainer[0].id) ? $("#" + temp.m_chartContainer[0].id)[0] : document.body;
//	}
	
	/** Latest html2canvas needs only parentDiv container for export in all browsers **/
	var temp = this;
	return $("#" + temp.m_chartContainer[0].id)[0];
};

/** @description Add a iFrame in DOM - to be used for export purpose */
ExportToPPTButton.prototype.createExportIframe = function() {
	this.removeExportIframe();
	var iframe = document.createElement("iframe");
	document.body.appendChild(iframe);
	iframe.setAttribute('id', "exportIframe");
	$(iframe).css({
		"display": "none",
		"visibility": "hidden",
		"width": "1px",
		"height": "1px"
	});
	return iframe;
};

/** @description Has to delete the iFrame from DOM, Otherwise all the previous event will be associated with it.
 * And on every click of exportPPT button, previous PPT's will also be exported */
ExportToPPTButton.prototype.removeExportIframe = function() {
	$("#exportIframe").remove();
};

ExportToPPTButton.prototype.ConvertDivToImageForppt = function() {
	var temp = this;
	var dashboardObj = temp.getDashboardObject();
	var tempWH = ((temp.m_dashboard.m_scalingenabled) ? {w: temp.m_dashboard.getAbsoluteLayout().m_ALWidth, h: temp.m_dashboard.getAbsoluteLayout().m_ALHeight} : {w: temp.m_dashboard.m_AbsoluteLayout.m_width, h: temp.m_dashboard.m_AbsoluteLayout.m_height});
	tempWH.w = tempWH.w*1 + temp.m_dashboard.getAbsoluteLayout().getBorderThickness()*2;
	tempWH.h = tempWH.h*1 + temp.m_dashboard.getAbsoluteLayout().getBorderThickness()*2;
	$(dashboardObj).css({
		'height': ($(dashboardObj).get(0).scrollHeight + temp.getScrollBarWidth() + temp.m_dashboard.getAbsoluteLayout().getBorderThickness()*2) + 'px',
		'width': ($(dashboardObj).get(0).scrollWidth + temp.getScrollBarWidth() + temp.m_dashboard.getAbsoluteLayout().getBorderThickness()*2) + 'px'
	});
	$('#TooltipDivExport' + temp.m_objectid).remove();
	/* remove timeline chart svg rect animation to avoid export issue */
	$(dashboardObj).find("svg").find(".timeSeries-stackHighlighter").find("animate").remove();
	$(dashboardObj).find("svg").find(".pointShapeColorAnimation").find("animate").remove();
	for(var i = 1; i<$(dashboardObj).find("svg").find(".pointShapeColorAnimation").length; i= i+2){
		var color = $(dashboardObj).find("svg").find(".pointShapeColorAnimation")[i-1].attributes[1].nodeValue;
		$(dashboardObj).find("svg").find(".pointShapeColorAnimation")[i].setAttribute("stop-color", color);
	}
	$(dashboardObj).find("svg").find(".pointShapeAnimation").find("animate").remove();
    
	this.removeExportIframe();
	function cb(canvas){
		showBlockUILoader(30000);
		try {
			$.ajax({
				url: temp.getExportPPTServieURL(),
				data: {
					"image": canvas.toDataURL("").split(',')[1],
					"name": (temp.m_filename != "") ? temp.m_filename : "Dashboard",
					"heading": temp.m_pptheading,
					"subheading": temp.m_pptsubheading,
				},
				type: 'post',
				cache: false,
				success: function(data) {
					temp.removeExportIframe();
					var re = new RegExp("\<column>(.*?)\</column>");
					var matchedString = data.match(re);
					var iframe = temp.createExportIframe();
					if (matchedString && matchedString[1]) {
						/** Remove the protocol before setting the source to iframe **/
						var src = matchedString[1].substr(matchedString[1].indexOf("://") + 1);
						iframe.setAttribute('src', src);
					} else {
		                alertPopUpModal({type:'error', message: "Error in PPT export", timeout: '3000'});
					}
					$(dashboardObj).css({
						'width': tempWH.w + 'px',
						'height': tempWH.h + 'px'
					});
					hideBlockUILoader();
				},
				error: function() {
	                alertPopUpModal({type:'error', message: "Error in PPT export", timeout: '3000'});
					$(dashboardObj).css({
						'width': tempWH.w + 'px',
						'height': tempWH.h + 'px'
					});
					hideBlockUILoader();
				}
			});
		} catch (e) {
			hideBlockUILoader();
		}
	};
	
	/** Hiding loader in IE, document.body is passed to capture dashboard and it captures the loader as well **/
	if (isIE = false || !!document.documentMode) // If Internet Explorer
		hideBlockUILoader();
	else if (isFirefox = typeof InstallTrigger !== 'undefined') // If Firefox
		hideBlockUILoader();
	else if ((/Edge\/12./i.test(navigator.userAgent))) // IF Edge
		hideBlockUILoader();
	else
		showBlockUILoader(30000);

	/*
	html2canvas(dashboardObj, {
		height: $(dashboardObj).get(0).scrollHeight,
		width: $(dashboardObj).get(0).scrollWidth,
		background: "#FFFFFF",
		onrendered: function(canvas) {
			cb(canvas);
		}
	});
	*/
	try{
		html2canvas(dashboardObj, {
			height: $(dashboardObj).get(0).scrollHeight + temp.m_dashboard.getAbsoluteLayout().getBorderThickness()*2,
			width: $(dashboardObj).get(0).scrollWidth + temp.m_dashboard.getAbsoluteLayout().getBorderThickness()*2,
			backgroundColor: temp.m_exportdefaultbgcolor,
			logging: IsBoolean(dGlobals.isDevMode)
		}).then(function(canvas){
			cb(canvas);
		});
	}catch(e){
		console.log(e);
	}
};
ExportToPPTButton.prototype.getPDFPageFormats = function() {
	return {
		'a0': [2383.94, 3370.39],
		'a1': [1683.78, 2383.94],
		'a2': [1190.55, 1683.78],
		'a3': [841.89, 1190.55],
		'a4': [595.28, 841.89],
		'a5': [419.53, 595.28],
		'a6': [297.64, 419.53],
		'a7': [209.76, 297.64],
		'a8': [147.40, 209.76],
		'a9': [104.88, 147.40],
		'a10': [73.70, 104.88],
		'b0': [2834.65, 4008.19],
		'b1': [2004.09, 2834.65],
		'b2': [1417.32, 2004.09],
		'b3': [1000.63, 1417.32],
		'b4': [708.66, 1000.63],
		'b5': [498.90, 708.66],
		'b6': [354.33, 498.90],
		'b7': [249.45, 354.33],
		'b8': [175.75, 249.45],
		'b9': [124.72, 175.75],
		'b10': [87.87, 124.72],
		'c0': [2599.37, 3676.54],
		'c1': [1836.85, 2599.37],
		'c2': [1298.27, 1836.85],
		'c3': [918.43, 1298.27],
		'c4': [649.13, 918.43],
		'c5': [459.21, 649.13],
		'c6': [323.15, 459.21],
		'c7': [229.61, 323.15],
		'c8': [161.57, 229.61],
		'c9': [113.39, 161.57],
		'c10': [79.37, 113.39],
		'dl': [311.81, 623.62],
		'letter': [612, 792],
		'government-letter': [576, 756],
		'legal': [612, 1008],
		'junior-legal': [576, 360],
		'ledger': [1224, 792],
		'tabloid': [792, 1224]
	};
};
/** @description method returns height for pdf **/
ExportToPPTButton.prototype.getPdfPageHeight = function(pdfHeight, docInternalHeight, topmargin) {
	if(pdfHeight > docInternalHeight) {
		return (docInternalHeight - topmargin);
	} else {
		return pdfHeight;
	}
	
};

ExportToPPTButton.prototype.replaceSvgWithCanvasForPdf = function(tempObject) {
    var temp = this;
    // this.$container = $(tempObject).clone();
    //find all svg elements in $container
    var svgElements = $(tempObject).find('svg');
    this.newelements = svgElements;
    //var svgElements = $("#temp").find('svg');
    $(svgElements).find(".timeSeries-stackHighlighter").each(function(index, element) {
        element.removeAttribute("filter");
    });
    var requiredCanvas = [];
    svgElements.each(function() {
        if (this.id.indexOf('svgTimeScale') < 0) {
            //if (this.id.indexOf('svgImgBVZ') != 0 ) {//&& this.id.indexOf('svgImageContainer') != 0
            var canvas, xml;
            canvas = document.createElement("canvas");
            canvas.className = "screenShotTempCanvas";
            canvas.id = this.id;
            var ctx = canvas.getContext('2d');
            ctx.canvas.width = this.clientWidth;
            ctx.canvas.height = this.clientHeight;
            ctx.canvas.style.position = "absolute";
            ctx.canvas.style.left = "0";
            ctx.canvas.style.top = "0";
            //convert SVG into a XML string
            xml = (new XMLSerializer()).serializeToString(this);
            // Removing the name space as IE throws an error
            xml = xml.replace(/xmlns=\"http:\/\/www\.w3\.org\/2000\/svg\"/, '');
            //draw the SVG onto a canvas
            canvg(canvas, xml, {
                ignoreMouse: true,
                ignoreAnimation: true
            });

            /**DAS-604 */
            //$(canvas).insertAfter(this);
            //hide the SVG element
            //this.className = "tempHide";
            //$(this).attr('class', 'tempHide');
            //$(this).hide();
            requiredCanvas.push(canvas);
        }
    });
    return requiredCanvas;
};

ExportToPPTButton.prototype.ConvertDivToImageForpdf = function(componentsIdArray) {
	var temp = this;
	var dashboardObj = temp.getDashboardObject();
	var tempWH = (IsBoolean(temp.m_dashboard.m_scalingenabled) ? {w: temp.m_dashboard.getAbsoluteLayout().m_ALWidth, h: temp.m_dashboard.getAbsoluteLayout().m_ALHeight} : {w: $(dashboardObj).get(0).scrollWidth + temp.getScrollBarWidth(), h: $(dashboardObj).get(0).scrollHeight + temp.getScrollBarWidth()});
	tempWH.w = tempWH.w*1 + temp.m_dashboard.getAbsoluteLayout().getBorderThickness()*2;
	tempWH.h = tempWH.h*1 + temp.m_dashboard.getAbsoluteLayout().getBorderThickness()*2;
	/** To capture Horizontal and vertical scrollable dashboard **/
	$(dashboardObj).css({
		'height': ($(dashboardObj).get(0).scrollHeight + temp.getScrollBarWidth() + temp.m_dashboard.getAbsoluteLayout().getBorderThickness()*2) + 'px',
		'width': ($(dashboardObj).get(0).scrollWidth + temp.getScrollBarWidth() + temp.m_dashboard.getAbsoluteLayout().getBorderThickness()*2) + 'px'
	});
	$('#TooltipDivExport' + temp.m_objectid).remove();
	/* remove timeline chart svg rect animation to avoid export issue */
	$(dashboardObj).find("svg").find(".timeSeries-stackHighlighter").find("animate").remove();
	$(dashboardObj).find("svg").find(".pointShapeColorAnimation").find("animate").remove();
	for(var i = 1; i<$(dashboardObj).find("svg").find(".pointShapeColorAnimation").length; i= i+2){
		var color =$(dashboardObj).find("svg").find(".pointShapeColorAnimation")[i-1].attributes[1].nodeValue;
		$(dashboardObj).find("svg").find(".pointShapeColorAnimation")[i].setAttribute("stop-color", color);
	}
	$(dashboardObj).find("svg").find(".pointShapeAnimation").find("animate").remove();
	
	/**DAS-660 remove datagrid-table extra rows for screenshot datagrid-only */
		/**DAS-660 remove datagrid-table extra rows for screenshot datagrid-only */
	var tableObject = dashboardObj.getElementsByClassName("datagrid-btable");
	if (tableObject !== null) {
		for(var i = 0; i<tableObject.length; i++){
			var tbody = tableObject[i].querySelector('tbody');
			var maxCount = 50;
			// Convert HTMLCollection to an array
		  	var rows = Array.from(tbody.rows);
			// Keep the first 50 rows and remove the rest
			  rows.slice(maxCount).forEach(row => {
			    tbody.removeChild(row);
			  });
		}
	}
	/*DAS-81 svg rendering support for pdf screenshot*/
	var can = this.replaceSvgWithCanvasForPdf(dashboardObj);

	/** disable the mouse wheel scroll, jspdf captures the black image if scrolled **/
	window.onwheel = function() {
		return false;
	}
	var overflowValue = $("#WatermarkDiv").css("overflow");

	/** disable the overflow for watermark div for black portion in portal export pdf when scrolled **/
	$("#WatermarkDiv").css("overflow", "");

	/** When export icon is on bottom of a scrollable dashboard, black image is coming for top portion **/
	var scroll = {};
	scroll.top = $(window).scrollTop();
	scroll.left = $(window).scrollLeft();
	window.scroll(0, 0);
	
	/*@decsription added below variables for color changes in heading and sub heading of chart data */
    var hcolor = hex2rgb(this.m_pdfheadingcolor);
    hcolor = pSBC(1 - this.m_pdfheadingopacity, hcolor, false, false);
    hColor = hcolor.match(/^rgba?[\s+]?\([\s+]?(\d+)[\s+]?,[\s+]?(\d+)[\s+]?,[\s+]?(\d+)[\s+]?/i);
    var shColor = hex2rgb(this.m_pdfsubheadingcolor);
    shColor = pSBC(1 - this.m_pdfsubheadingopacity, shColor, false, false);
    shColor = shColor.match(/^rgba?[\s+]?\([\s+]?(\d+)[\s+]?,[\s+]?(\d+)[\s+]?,[\s+]?(\d+)[\s+]?/i);
    var hfColor = hex2rgb(this.m_pdfhfontcolor);
    hfColor = hfColor.match(/^rgba?[\s+]?\([\s+]?(\d+)[\s+]?,[\s+]?(\d+)[\s+]?,[\s+]?(\d+)[\s+]?/i);
    var shfColor = hex2rgb(this.m_pdfshfontcolor);
    shfColor = shfColor.match(/^rgba?[\s+]?\([\s+]?(\d+)[\s+]?,[\s+]?(\d+)[\s+]?,[\s+]?(\d+)[\s+]?/i);

	if (isIE = false || !!document.documentMode) // If Internet Explorer
		hideBlockUILoader();
	else if (isFirefox = typeof InstallTrigger !== 'undefined') // If Firefox
		hideBlockUILoader();
	else if ((/Edge\/12./i.test(navigator.userAgent))) // IF Edge
		hideBlockUILoader();
	else
		showBlockUILoader(30000);

	this.removeExportIframe();

	var pdfFormat = temp.m_pdfformat ? temp.m_pdfformat : "standard";
	var pdfFormatWidth = {
		"a3": 280,
		"a4": 190,
		"a5": 120,
		"letter": 200,
		"legal": 200,
		"standard": 190
	};
	var pdfCalcWidth = pdfFormatWidth[pdfFormat] * 1;
	var pdfCalcHeight = pdfCalcWidth * ($(dashboardObj).outerHeight() / $(dashboardObj).outerWidth());
	var type = "image/jpeg";
	var drawHeading = function(doc, text) {
		doc.setDrawColor(220, 220, 220);
		doc.setFillColor(parseInt(hColor[1]), parseInt(hColor[2]), parseInt(hColor[3]));
        doc.setTextColor(parseInt(hfColor[1]), parseInt(hfColor[2]), parseInt(hfColor[3]));
		doc.rect(10, 20, pdfCalcWidth, 10, 'F');
		doc.line(10, 20, (pdfCalcWidth * 1 + 10), 20);
		doc.setFontSize(15);
		doc.text(12, 27, text);
		return doc;
	};
	var drawSubHeading = function(doc, text) {
		doc.setFillColor(parseInt(shColor[1]), parseInt(shColor[2]), parseInt(shColor[3]));
        doc.setTextColor(parseInt(shfColor[1]), parseInt(shfColor[2]), parseInt(shfColor[3]));
		doc.rect(10, 30, pdfCalcWidth, 8, 'F');
		doc.line(10, 38, (pdfCalcWidth * 1 + 10), 38);
		doc.setFontSize(10);
		doc.text(12, 35, text);
		return doc;
	};
	var drawWidgetHeading = function(doc, text) {
		doc.setDrawColor(220, 220, 220);
		doc.setFillColor(242, 250, 250);
		doc.setTextColor(120, 120, 120);
		doc.rect(10, 20, pdfCalcWidth, 8, 'F');
		doc.line(10, 28, (pdfCalcWidth * 1 + 10), 28);
		doc.setFontSize(10);
		doc.text(12, 25, text);
		return doc;
	};
	var onrenderedHandler = function(canvas) {

		if (isIE = false || !!document.documentMode) // If Internet Explorer
			showBlockUILoader(30000);
		else if (isFirefox = typeof InstallTrigger !== 'undefined') // If Firefox
			showBlockUILoader(30000);
		else if ((/Edge\/12./i.test(navigator.userAgent))) // IF Edge
			showBlockUILoader(30000);

		var a = temp.m_pdforientation;
		var b = 'mm';
		var c = pdfFormat;
		var d = false;
		if(pdfFormat == 'default'){
			var b = 'pt';
			var c = [canvas.width * 0.75, canvas.height * 0.75];
		}
		var doc = new jsPDF(a, b, c, d);
		doc.setProperties({
			title: 'Export Dashboard',
			subject: 'Export dashboard to PDF',
			keywords: 'BizViz Technlogies Pvt. Ltd.',
			creator: 'www.bdbizviz.com'
		});

		var imgData = canvas.toDataURL(type);
		doc = (temp.m_pptheading !== "" && pdfFormat !== 'default') ? drawHeading(doc, temp.m_pptheading) : doc;
		doc = (temp.m_pptsubheading !== "" && pdfFormat !== 'default') ? drawSubHeading(doc, temp.m_pptsubheading) : doc;
		if(pdfFormat == 'default'){
			 pdfCalcWidth = doc.internal.pageSize.getWidth() - 20;
        	 pdfCalcHeight = doc.internal.pageSize.getHeight() - 40;
		}else{
			pdfCalcHeight = temp.getPdfPageHeight(pdfCalcHeight, doc.internal.pageSize.getHeight(), 40);
		}
		if(temp.m_pptheading !== "" || temp.m_pptsubheading !== ""){
			doc.addImage(imgData, 'JPEG', 10, 40, pdfCalcWidth, pdfCalcHeight);
		} else {
			doc.addImage(imgData, 'JPEG', 10, 15, pdfCalcWidth, pdfCalcHeight);
		}
		var tempelem = temp.newelements;

        for (var a = 0; a < tempelem.length; a++) {
            for (var b = 0; b < can.length; b++) {
                if (tempelem[a].id == can[b].id) {
                    $(can[b]).remove();
                    $(tempelem[a]).show();
                    break;
                }
            }
        }

		function lastStep() {
			try {
				var pageCount = doc.internal.getNumberOfPages();

	             // For each page, print the page number and the total pages
	             for(var i = 1; i <= pageCount; i++) {
	                  // Go to page i
	                 doc.setPage(i);
	                  //Print Page 1 of 4 for example
	                 doc.text('Page ' + String(i) + ' of ' + String(pageCount),doc.internal.pageSize.getWidth()-20,doc.internal.pageSize.getHeight()-10,null,null,"right");
	             }
				var data = doc.output();
				var buffer = new ArrayBuffer(data.length);
				var array = new Uint8Array(buffer);
				for (var i = 0, len = data.length; i < len; i++) {
					array[i] = data.charCodeAt(i);
				}
				var filename = temp.m_filename != "" ? temp.m_filename : "Dashboard";

				var blob = new Blob([array], {
					type: "application/pdf",
					encoding: "raw"
				});

				if (window.saveAs) {
					window.saveAs(blob, filename + ".pdf");
				} else {
					window.navigator.msSaveBlob(blob, filename + ".pdf");
				}

			} catch (e) {
				console.log("Export pdf failed !");
			}

			/** To capture Horizontal and vertical scrollable dashboard **/
			$(dashboardObj).css({
				'width': tempWH.w + 'px',
				'height': tempWH.h + 'px'
			});

			/** To capture complete dashboard scroll position changed to 0-0 and set back to original **/
			window.scroll(scroll.left, scroll.top);

			/** enable the mouse wheel scroll when pdf export done **/
			window.onwheel = function() {
				return true;
			}

			/** enable the overflow for watermarkdiv for black portion in portal export pdf when scrolled **/
			$("#WatermarkDiv").css("overflow", overflowValue);

			hideBlockUILoader();
		};

		function nextStep() {
			var comp = temp.m_dashboard.m_widgetsArray[i];
			if (i == temp.m_dashboard.m_widgetsArray.length) {
				lastStep();
				return;
			} else if (comp && 
				(comp.m_objecttype == 'chart' || comp.m_objecttype == 'datagrid' || comp.m_objecttype == 'scorecard' || comp.m_objecttype == 'funnel') &&
				comp.m_isDataSetavailable &&
				(IsBoolean(temp.m_exportonlyvisiblecomp) ? IsBoolean(comp.visibilityStatus) : true) &&
				(componentsIdArray === undefined || componentsIdArray.indexOf(comp.m_objectid) > -1)) {
				var draggableWidgetId = "draggableDiv" + comp.m_objectid;
				var draggableWidgetName = comp.m_objectname;
				var widgetObject = $("#" + draggableWidgetId);

				var chartVisibilityStatus = comp.visibilityStatus;
				if (!IsBoolean(chartVisibilityStatus)) {
					comp.showWidget();
				}
				/** keeping chart width as 3/4 of page width so chart will not flood out of boundry **/
				if(comp.m_exporttype == "screenshot"){
				var w = pdfCalcWidth * 3 / 4;
				var h = w * ($("#" + draggableWidgetId)[0].clientHeight / $("#" + draggableWidgetId)[0].clientWidth);
				if ( (temp.svgCharts.indexOf(comp.m_componenttype) > -1) && 
						((isIE = false || !!document.documentMode) || (isFirefox = typeof InstallTrigger !== 'undefined'))) {
					var widgetImageData = replaceSvgWithCanvas(widgetObject);
					doc.addPage();
					doc = drawWidgetHeading(doc, draggableWidgetName);
					h = temp.getPdfPageHeight(h, doc.internal.pageSize.getHeight(), 30);
					try {
						doc.addImage(widgetImageData, 'JPEG', 10, 30, w, h);
					} catch (e) {
						console.log(draggableWidgetName + " is not exported to pdf");
						console.log(e);
					}

					if (!IsBoolean(chartVisibilityStatus)) {
						comp.hideWidget();
					}
					i++;
					nextStep();
				} else {
					if(temp.svgCharts.indexOf(comp.m_componenttype) > -1){
						var widgetImageEle = temp.replaceSvgWithCanvasForPdf(widgetObject[0]);
					}
					/** To export components which are placed far in dashboard-with-scroll **/
//					$(widgetObject).css({
//						'position': 'fixed',
//						'top': "0px",
//						'left': "0px",
//						'height': ($(widgetObject).get(0).scrollHeight + getScrollBarWidth()) + 'px',
//						'width': ($(widgetObject).get(0).scrollWidth + getScrollBarWidth()) + 'px'
//					});
					function cb(canvas){
						var widgetImageData = canvas.toDataURL(type);
						doc.addPage();
						h = temp.getPdfPageHeight(h, doc.internal.pageSize.getHeight(), 30);
						if(temp.m_pdfformat !== 'default'){
							doc = drawWidgetHeading(doc, draggableWidgetName);
						}

						try {
							doc.addImage(widgetImageData, 'JPEG', 10, 30, w, h);
							var tempelem = temp.newelements;

					        for (var a = 0; a < tempelem.length; a++) {
					            for (var b = 0; b < widgetImageEle.length; b++) {
					                if (tempelem[a].id == widgetImageEle[b].id) {
					                    $(widgetImageEle[b]).remove();
					                    $(tempelem[a]).show();
					                    break;
					                }
					            }
					        }
						} catch (e) {
							console.log(draggableWidgetName + " is not exported to pdf");
							console.log(e);
						}

						if (!IsBoolean(chartVisibilityStatus)) {
							comp.hideWidget();
						}
						/** To export components which are placed far in dashboard-with-scroll **/
//						$(widgetObject).css({
//							'position': 'absolute',
//							'top': comp.m_top + 'px',
//							'left': comp.m_left + 'px',
//							'width': comp.m_width + 'px',
//							'height': comp.m_height + 'px'
//						});

						i++;
						nextStep();
					}
					/*
					html2canvas(widgetObject, {
						height: ($(widgetObject).get(0).scrollHeight),
						width: ($(widgetObject).get(0).scrollWidth),
						background: "#FFFFFF",
						onrendered: function(canvas) {
							cb(canvas);
						}
					});
					*/
					try{
						setTimeout(function() {
							html2canvas(widgetObject[0], {
								height: ($(widgetObject).get(0).scrollHeight + temp.getScrollBarWidth()) + 'px',
								width: ($(widgetObject).get(0).scrollWidth + temp.getScrollBarWidth()) + 'px',
								backgroundColor: comp.m_exportdefaultbgcolor,
								logging: IsBoolean(dGlobals.isDevMode)
							}).then(function(canvas){
								cb(canvas);
							});
						},250);
					}catch(e){
						console.log(e);
					}
				}
			   } else {
				   var
		           	 columnHeadsCumulative = [],
		           	    rowdataCumulative = [],
		           	    alertColorsCumulative = [],
		           	    textAlignCumululative = [];
				   var tempObject = temp.PdfTabular(temp, comp.m_objectId);
				   columnHeadsCumulative.push(tempObject.columnHeadsCumulative) ;
	               rowdataCumulative.push(tempObject.rowdataCumulative);
	               alertColorsCumulative.push(tempObject.alertColorsCumulative);
	               textAlignCumululative.push(tempObject.textAlignCumululative);

	                doc.addPage();
	                var pageWidth = doc.internal.pageSize.getWidth() - 20;
	                doc = drawWidgetHeading(doc, draggableWidgetName);
	                
	                var columns = columnHeadsCumulative[0][0];
                    var rows = rowdataCumulative[0][0];
                    
                    temp.TabularDoc(doc, columns, rows, 20, comp, textAlignCumululative, alertColorsCumulative, 0);

                    
                i++;
    			nextStep();
			   }
			} else {
				i++;
				nextStep();
			}
		};

		/** Pdf will export all the charts/grids components in pdf when the flag is set to true. **/
		if (IsBoolean(temp.m_exportallcompseperatelyinpdf)) {
			var i = 0;
			nextStep();
		} else {
			lastStep();
		}
	};
	/*
	html2canvas(dashboardObj, {
		height: ($(dashboardObj).get(0).scrollHeight + getScrollBarWidth()),
		width: ($(dashboardObj).get(0).scrollWidth + getScrollBarWidth()),
		background: "#FFFFFF",
		isFirstPage: true,
		id: temp.m_chartContainer[0].id,
		browsertype: temp.m_isIE,
		onrendered: onrenderedHandler
	});
	*/
	try {
    if (this.m_pdftype == "screenshot" || !IsBoolean(this.m_exportwindow)) {
        html2canvas(dashboardObj, {
            height: ($(dashboardObj).get(0).scrollHeight + temp.getScrollBarWidth() + temp.m_dashboard.getAbsoluteLayout().getBorderThickness() * 2),
            width: ($(dashboardObj).get(0).scrollWidth + temp.getScrollBarWidth() + temp.m_dashboard.getAbsoluteLayout().getBorderThickness() * 2),
            backgroundColor: temp.m_exportdefaultbgcolor,
            isFirstPage: true,
            id: temp.m_chartContainer[0].id,
            browsertype: temp.m_isIE,
            logging: IsBoolean(dGlobals.isDevMode)
        }).then(function(canvas) {
            onrenderedHandler(canvas);
        });
    } else {
        if (componentsIdArray.length > 0) {
            if (this.m_pdfpages == "multiple") {
                for (var i = 0; i < temp.m_dashboard.m_widgetsArray.length; i++) {
                    if (temp.m_dashboard.m_widgetsArray[i].m_objecttype == "chart" || temp.m_dashboard.m_widgetsArray[i].m_objecttype == "datagrid" || temp.m_dashboard.m_widgetsArray[i].m_objecttype == "funnel" || temp.m_dashboard.m_widgetsArray[i].m_objecttype == "scorecard") {
                        if (IsBoolean(componentsIdArray.includes(temp.m_dashboard.m_widgetsArray[i].m_objectid))) {
                            temp.m_dashboard.m_widgetsArray[i].m_exporttopdfgrid = {
                                "exportastable": "true",
                                "theme": temp.m_pdfgridtype,
                                "orientation": temp.m_pdforientaion,
                                "filterdetails": temp.m_pdffilterdetails
                            };
                            if (temp.m_dashboard.m_widgetsArray[i].plugin.component !== undefined && temp.m_dashboard.m_widgetsArray[i].plugin.component !== "" ) {
                            temp.m_dashboard.m_widgetsArray[i].plugin.exportToPDF();
                            }
                        }
                    }
                }
            } else {
                var
           	    columnHeadsCumulative = [],
           	    rowdataCumulative = [],
           	    alertColorsCumulative = [],
           	    textAlignCumululative = [],
                dbHeading = temp.m_pptheading,
                dbSubHeading = temp.m_pptsubheading,
                fileName = temp.m_filename;
           	 var tempObject = this.PdfTabular(temp, componentsIdArray);
               
               columnHeadsCumulative.push(tempObject.columnHeadsCumulative);
               rowdataCumulative.push(tempObject.rowdataCumulative);
               alertColorsCumulative.push(tempObject.alertColorsCumulative);
               textAlignCumululative.push(tempObject.textAlignCumululative);

                var doc = new jsPDF(this.m_pdftabularorientation, 'mm');
                var pageWidth = doc.internal.pageSize.getWidth() - 20;

                /* @descrption : Added below text changes for pdf heading & sub-heading */
                doc.setFontSize(16);
                doc.setFontType("bold");
                var textWidth = doc.getStringUnitWidth(dbHeading) * doc.internal.getFontSize() / doc.internal.scaleFactor;
                var textOffset = (doc.internal.pageSize.getWidth() - textWidth) / 2;
                doc.text(dbHeading, textOffset, 10);
                doc.setFontSize(12);
                var textWidth = doc.getStringUnitWidth(dbSubHeading) * doc.internal.getFontSize() / doc.internal.scaleFactor;
                var textOffset = (doc.internal.pageSize.getWidth() - textWidth) / 2;
                doc.text(dbSubHeading, textOffset, 16);
                doc.setFontType("normal");

                var count = 0;

                for (var x = 0; x < temp.m_dashboard.m_widgetsArray.length; x++) {
                    var
                        heading = temp.m_dashboard.m_widgetsArray[x].m_pptheading,
                        subHeading = temp.m_dashboard.m_widgetsArray[x].m_pptsubheading;
                    if (temp.m_dashboard.m_widgetsArray[x].m_objecttype == "chart" || temp.m_dashboard.m_widgetsArray[x].m_objecttype == "datagrid" || temp.m_dashboard.m_widgetsArray[x].m_objecttype == "funnel" || temp.m_dashboard.m_widgetsArray[x].m_objecttype == "scorecard") {
                        if (temp.m_dashboard.m_widgetsArray[x].m_repeaterCharts !== undefined && this.m_dashboard.m_widgetsArray[x].m_repeaterCharts.length > 0) {
                            for (var rcomp = 0; rcomp < temp.m_dashboard.m_widgetsArray[x].m_repeaterCharts.length; rcomp++) {
                            if (IsBoolean(componentsIdArray.includes(temp.m_dashboard.m_widgetsArray[x].m_repeaterCharts[rcomp].m_objectid))) {
                                
                            	var shPos = this.PdfPageHeader(doc, count, heading, subHeading, temp.m_dashboard.m_widgetsArray[x].m_repeaterCharts[rcomp], hColor, hfColor, shColor, shfColor);
                                var columns = columnHeadsCumulative[0][count];
                                var rows = rowdataCumulative[0][count];
                                this.TabularDoc(doc, columns, rows, shPos, temp.m_dashboard.m_widgetsArray[x].m_repeaterCharts[rcomp], textAlignCumululative, alertColorsCumulative, count);

                                 /*Added createdHeaderCell & createdCell for getting alerts in rows & text alignment */
                                count++;
                              }
                            }
                        } else if (IsBoolean(componentsIdArray.includes(temp.m_dashboard.m_widgetsArray[x].m_objectid))) {
                            
                            var shPos = this.PdfPageHeader(doc, count, heading, subHeading, temp.m_dashboard.m_widgetsArray[x], hColor, hfColor, shColor, shfColor);
                            var columns = columnHeadsCumulative[0][count];
                            var rows = rowdataCumulative[0][count];
                            this.TabularDoc(doc, columns, rows, shPos, temp.m_dashboard.m_widgetsArray[x], textAlignCumululative, alertColorsCumulative, count);

                            count++;
                        }
                    }
                }

                var pageCount = doc.internal.getNumberOfPages();

	             // For each page, print the page number and the total pages
	             for(var i = 1; i <= pageCount; i++) {
	                  // Go to page i
	                 doc.setPage(i);
	                  //Print Page 1 of 4 for example
	                 doc.text('Page ' + String(i) + ' of ' + String(pageCount),doc.internal.pageSize.getWidth()-20,doc.internal.pageSize.getHeight()-10,null,null,"right");
	             }
	             var tempelem = temp.newelements;

	             for (var a = 0; a < tempelem.length; a++) {
	                 for (var b = 0; b < can.length; b++) {
	                     if (tempelem[a].id == can[b].id) {
	                         $(can[b]).remove();
	                         $(tempelem[a]).show();
	                         break;
	                     }
	                 }
	             }
                var data = doc.output();
                var buffer = new ArrayBuffer(data.length);
                var array = new Uint8Array(buffer);
                for (var i = 0; i < data.length; i++) {
                    array[i] = data.charCodeAt(i);
                }
                var blob = new Blob([array], {
                    type: 'application/pdf',
                    encoding: 'raw'
                });
                if (window.saveAs) {
                    window.saveAs(blob, fileName + ".pdf");
                } else {
                    window.navigator.msSaveBlob(blob, fileName + ".pdf");
                }
            }
        } else {
            alertPopUpModal({
                type: 'error',
                message: "Error occurred. No chart is selected to download",
                timeout: '3000'
            });
        }
        hideBlockUILoader();
    }
} catch (e) {
    console.log(e);
}
};

ExportToPPTButton.prototype.TabularDoc = function(doc, columns, rows, shPos, chart, textAlignCumululative, alertColorsCumulative, count){
	doc.autoTable(columns, rows, {
        theme: this.m_pdfgridtype,
        startY: shPos + 10,
        pageBreak: 'auto',
        tableWidth: 'auto',
        margin: {
            horizontal: 10
        },
        styles: {
            overflow: 'linebreak'
        },
        bodyStyles: {
            valign: 'top'
        },
        columnStyles: {
            email: {
                columnWidth: 'wrap'
            }
        },
        createdHeaderCell: function(cell, cellData) {
            if ((chart.m_objecttype == "datagrid" || chart.m_objecttype == "scorecard") && textAlignCumululative[0][count].length > 0) {
                if (IsBoolean(chart.m_usefieldalign)) {
                    cell.styles.halign = textAlignCumululative[0][count][0][cellData.column.index];
                } else {
                    cell.styles.halign = chart.m_headertextalign;
                }
            }
        },
        createdCell: function(cell, cellData) {
            if ((chart.m_objecttype == "datagrid" || chart.m_objecttype == "scorecard") && textAlignCumululative[0][count].length > 0) {
                cell.styles.halign = textAlignCumululative[0][count][cellData.row.index][cellData.column.index];
                if (IsBoolean(chart.getAlertObj()[chart.getStringARSC(cellData.column.dataKey)])) {
                    if (chart.getAlertObj()[chart.getStringARSC(cellData.column.dataKey)].m_alerttype == 'colorfill') {
                        cell.styles.fillColor = alertColorsCumulative[0][count][cellData.row.index][cellData.column.index];
                    }
                }
            }
        }
    });	
};

ExportToPPTButton.prototype.PdfPageHeader = function(doc, count, heading, subHeading, chart, hColor, hfColor, shColor, shfColor) {

    var
        yPos = (count == 0) ? 0 : doc.autoTableEndPosY(),
        hPos = (heading !== "") ? (yPos + 27) : yPos,
        shPos = ((subHeading !== "") && (hPos === yPos)) ? (hPos + 27) : ((subHeading !== "") ? (hPos + 8) : hPos);
    var pageWidth = doc.internal.pageSize.getWidth() - 20;
    if (shPos < 27)
        shPos = 35;
    /*yPos,hPos & shPos are used for position of y-axis , heading and sub-heading start positions of each chart data*/

    if (IsBoolean(this.m_pdffilterdetails)) {
        var compFilterValues = "";
        var ConnectionDetail = gvController.dashboard.m_DataProviders.m_dataUrlIdObjMap[chart.m_datasource]; //temp.m_dashboard.m_widgetsArray[x].m_repeaterCharts[rcomp]
        var filterKeys = ConnectionDetail.getKeys();
        for (var j = 0; j < filterKeys.length; j++) {
            compFilterValues += filterKeys[j] + "= '" + ConnectionDetail.getClauseData()[(filterKeys[j]).toLowerCase()] + ((j < filterKeys.length - 1) ? "' | " : "'");
        }
        doc.setFontSize(10);
        doc.text(compFilterValues, 12, shPos + 8);
    }

    if (heading !== "") {
        doc.setDrawColor(220, 220, 220);
        doc.setFillColor(parseInt(hColor[1]), parseInt(hColor[2]), parseInt(hColor[3]));
        doc.setTextColor(parseInt(hfColor[1]), parseInt(hfColor[2]), parseInt(hfColor[3]));
        doc.rect(10, hPos - 7, pageWidth, 10, 'F');
        doc.line(10, hPos - 7, (pageWidth + 10), hPos - 7);
        doc.setFontSize(15);
        doc.text(12, hPos, heading);
    }
    if (subHeading !== "") {
        doc.setFillColor(parseInt(shColor[1]), parseInt(shColor[2]), parseInt(shColor[3]));
        doc.setTextColor(parseInt(shfColor[1]), parseInt(shfColor[2]), parseInt(shfColor[3]));
        doc.rect(10, shPos - 5, pageWidth, 8, 'F');
        doc.line(10, shPos + 3, (pageWidth + 10), shPos + 3);
        doc.setFontSize(10);
        doc.text(12, shPos, subHeading);
    }
    return shPos;
};

ExportToPPTButton.prototype.PdfTabular = function(temp, componentsIdArray){

	var
	tempObject = {},
	columnHeadsCumulative = [],
    rowdataCumulative = [],
    alertColorsCumulative = [],
    textAlignCumululative = [];
	for (var k1 = 0; k1 < temp.m_dashboard.m_widgetsArray.length; k1++) {
        if (temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts !== undefined && this.m_dashboard.m_widgetsArray[k1].m_repeaterCharts.length > 0) {
            for (var rcomp = 0; rcomp < temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts.length; rcomp++) {
            if (IsBoolean(componentsIdArray.includes(temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp].m_objectid))) {
                temp.showChartData = new ShowChartData(temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp]);
                var
                    rowdata = [],
                    columns = [],
                    columnHeads = [],
                    allColumnHeads = temp.showChartData.getColumnHeads(),
                    headKeys = ['title', 'dataKey'],
                    alertColorRow = [],
                    textAlign = [];

                for (var i = 0; i < allColumnHeads.columnHeads.length; i++) {
                    var map = {};
                    if ((temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp].m_objecttype == "datagrid" || temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp].m_objecttype == "scorecard") || (temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp].m_objecttype == "chart" || temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp].m_objecttype == "funnel")) {
                        for (var j = 0; j < headKeys.length; j++) {
                            map[headKeys[j]] = headKeys[j] == 'title' ? allColumnHeads.columnHeads[i].title : allColumnHeads.columnHeads[i].field;
                        }
                        columnHeads.push(map);
                    }
                }

                columnHeadsCumulative.push(columnHeads);

                for (var i1 = 0; i1 < temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp].getDataProvider().length; i1++) {
                    var rows = {};
                    var alertColors = {};
                    var align = {};
                    for (var j = 0, k = 0; j < allColumnHeads.columnNames.length; j++) {
                        var val = temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp].getDataProvider()[i1][allColumnHeads.columnNames[j].field];
                        if ((temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp].m_objecttype == "datagrid" || temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp].m_objecttype == "scorecard") && (IsBoolean(temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp].m_seriesVisibleArr[allColumnHeads.columnNames[j].field]))) {
                            align[k] = ((temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp].m_objecttype == "scorecard") || (temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp].m_datagridtype == "DynamicDatagrid")) ? temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp].m_textAlignArr[allColumnHeads.columnNames[j].field] : temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp].m_textAlignArr[k];
                            rows[columnHeads[k].dataKey] = (val !== "") ? temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp].getFormattedCellValue(val, columnHeads[k].dataKey, k) : val;
                            if (temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp].m_repeaterCharts[rcomp].getAlertObj()[allColumnHeads.columnNames[j].field] != undefined) {
                                if (IsBoolean(temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp].getAlertObj()[allColumnHeads.columnNames[j].field].getDynamicRange()) && temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp].m_datagridtype != "DynamicDatagrid") {
                                    var color = temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp].getAlertObj()[allColumnHeads.columnNames[j].field].getCellBackGroundColor(allColumnHeads.columnNames[j].field, j, val, rows, i1);
                                    var colorUpdated = (color[0] != "#") ? rgb2hex(color) : color;
                                    alertColors[k] = colorUpdated;
                                } else {
                                    var compareColName = temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp].getAlertObj()[allColumnHeads.columnNames[j].field].m_comparecolumn;
                                    var comapreColData = temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp].getDataProvider()[i1][compareColName];
                                    var tempObj = temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp].getAlertObj()[allColumnHeads.columnNames[j].field].drawGridAlerts(comapreColData, val, j);
                                    alertColors[k] = tempObj.colorCode;
                                }
                            }
                            k++;
                        } else if ((temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp].m_objecttype == "chart") || (temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp].m_objecttype == "funnel")) {
                            /* Added below block to check whether the component is circumplex and groupbar chart,
                            	because they have subcategory names which are converted to NaN when getFormaterForToolTip is called*/
                            switch (temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp].m_componenttype) {
                                case "circumplex_chart":
                                case "group_bar_chart":
                                    if (_.contains(temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp].m_categoryNames, allColumnHeads.columnNames[j].field) || _.contains(temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp].m_subCategoryNames, allColumnHeads.columnNames[j].field)) {
                                        rows[columnHeads[k].dataKey] = val;
                                    } else {
                                        rows[columnHeads[k].dataKey] = (val !== "") ? temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp].getFormatterForToolTip(val) : val;
                                    }
                                    break;
                                case "project_timeline_chart":
                                case "trellis_chart":
        	 						rows[columnHeads[k].dataKey] = val;
        							break;
                                default:
                                    if (_.contains(temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp].m_categoryNames, allColumnHeads.columnNames[j].field)) {
                                        rows[columnHeads[k].dataKey] = val;
                                    } else {
                                        rows[columnHeads[k].dataKey] = (val !== "") ? temp.m_dashboard.m_widgetsArray[k1].m_repeaterCharts[rcomp].getFormatterForToolTip(val) : val;
                                    }
                                    break;
                            }
                            k++;
                        }
                    }
                    rowdata.push(rows);
                    alertColorRow.push(alertColors);
                    textAlign.push(align);
                }
                rowdataCumulative.push(rowdata);
                alertColorsCumulative.push(alertColorRow);
                textAlignCumululative.push(textAlign);
              }
            }
        } else if (IsBoolean(componentsIdArray.includes(temp.m_dashboard.m_widgetsArray[k1].m_objectid))) {
            temp.showChartData = new ShowChartData(temp.m_dashboard.m_widgetsArray[k1]);
            var
                dbHeading = temp.m_pptheading,
                dbSubHeading = temp.m_pptsubheading,
                fileName = temp.m_filename,
                rowdata = [],
                columns = [],
                columnHeads = [],
                allColumnHeads = this.showChartData.getColumnHeads(),
                headKeys = ['title', 'dataKey'],
                alertColorRow = [],
                textAlign = [];

            for (var i = 0; i < allColumnHeads.columnHeads.length; i++) {
                var map = {};
                if ((temp.m_dashboard.m_widgetsArray[k1].m_objecttype == "datagrid" || temp.m_dashboard.m_widgetsArray[k1].m_objecttype == "scorecard") || (temp.m_dashboard.m_widgetsArray[k1].m_objecttype == "chart" || temp.m_dashboard.m_widgetsArray[k1].m_objecttype == "funnel")) {
                    for (var j = 0; j < headKeys.length; j++) {
                        map[headKeys[j]] = headKeys[j] == 'title' ? allColumnHeads.columnHeads[i].title : allColumnHeads.columnHeads[i].field;
                    }
                    columnHeads.push(map);
                }
            }

            columnHeadsCumulative.push(columnHeads);

            for (var i1 = 0; i1 < temp.m_dashboard.m_widgetsArray[k1].getDataProvider().length; i1++) {
                var rows = {};
                var alertColors = {};
                var align = {};
                for (var j = 0, k = 0; j < allColumnHeads.columnNames.length; j++) {
                    var val = temp.m_dashboard.m_widgetsArray[k1].getDataProvider()[i1][allColumnHeads.columnNames[j].field];
                    if ((temp.m_dashboard.m_widgetsArray[k1].m_objecttype == "datagrid" || temp.m_dashboard.m_widgetsArray[k1].m_objecttype == "scorecard") && (IsBoolean(temp.m_dashboard.m_widgetsArray[k1].m_seriesVisibleArr[allColumnHeads.columnNames[j].field]))) {
                        align[k] = ((temp.m_dashboard.m_widgetsArray[k1].m_objecttype == "scorecard") || (temp.m_dashboard.m_widgetsArray[k1].m_datagridtype == "DynamicDatagrid")) ? temp.m_dashboard.m_widgetsArray[k1].m_textAlignArr[allColumnHeads.columnNames[j].field] : temp.m_dashboard.m_widgetsArray[k1].m_textAlignArr[k];
                        rows[columnHeads[k].dataKey] = (val !== "") ? temp.m_dashboard.m_widgetsArray[k1].getFormattedCellValue(val, columnHeads[k].dataKey, k) : val;
                        if (temp.m_dashboard.m_widgetsArray[k1].getAlertObj()[allColumnHeads.columnNames[j].field] != undefined) {
                            if (IsBoolean(temp.m_dashboard.m_widgetsArray[k1].getAlertObj()[allColumnHeads.columnNames[j].field].getDynamicRange()) && temp.m_dashboard.m_widgetsArray[k1].m_datagridtype != "DynamicDatagrid") {
                                var color = temp.m_dashboard.m_widgetsArray[k1].getAlertObj()[allColumnHeads.columnNames[j].field].getCellBackGroundColor(allColumnHeads.columnNames[j].field, j, val, rows, i1);
                                var colorUpdated = (color[0] != "#") ? rgb2hex(color) : color;
                                alertColors[k] = colorUpdated;
                            } else {
                                var compareColName = temp.m_dashboard.m_widgetsArray[k1].getAlertObj()[allColumnHeads.columnNames[j].field].m_comparecolumn;
                                var comapreColData = temp.m_dashboard.m_widgetsArray[k1].getDataProvider()[i1][compareColName];
                                var tempObj = temp.m_dashboard.m_widgetsArray[k1].getAlertObj()[allColumnHeads.columnNames[j].field].drawGridAlerts(comapreColData, val, j);
                                alertColors[k] = tempObj.colorCode;
                            }
                        }
                        k++;
                    } else if ((temp.m_dashboard.m_widgetsArray[k1].m_objecttype == "chart") || (temp.m_dashboard.m_widgetsArray[k1].m_objecttype == "funnel")) {
                        /* Added below block to check whether the component is circumplex and groupbar chart,
                        	because they have subcategory names which are converted to NaN when getFormaterForToolTip is called*/
                        switch (temp.m_dashboard.m_widgetsArray[k1].m_componenttype) {
                            case "circumplex_chart":
                            case "decomposition_chart":
                            	rows[columnHeads[k].dataKey] = val;
                            	break;
                            case "group_bar_chart":
                                if (_.contains(temp.m_dashboard.m_widgetsArray[k1].m_categoryNames, allColumnHeads.columnNames[j].field) || _.contains(temp.m_dashboard.m_widgetsArray[k1].m_subCategoryNames, allColumnHeads.columnNames[j].field)) {
                                    rows[columnHeads[k].dataKey] = val;
                                } else {
                                    rows[columnHeads[k].dataKey] = (val !== "") ? temp.m_dashboard.m_widgetsArray[k1].getFormatterForToolTip(val) : val;
                                }
                                break;
                            case "project_timeline_chart":
                            case "trellis_chart":
        	 				    rows[columnHeads[k].dataKey] = val;
        					    break;
                            default:
                                if (_.contains(temp.m_dashboard.m_widgetsArray[k1].m_categoryNames, allColumnHeads.columnNames[j].field)) {
                                    rows[columnHeads[k].dataKey] = val;
                                } else {
                                    rows[columnHeads[k].dataKey] = (val !== "") ? temp.m_dashboard.m_widgetsArray[k1].getFormatterForToolTip(val) : val;
                                }
                                break;
                        }
                        k++;
                    }
                }
                rowdata.push(rows);
                alertColorRow.push(alertColors);
                textAlign.push(align);
            }
            rowdataCumulative.push(rowdata);
            alertColorsCumulative.push(alertColorRow);
            textAlignCumululative.push(textAlign);
        }
    }
	tempObject.columnHeadsCumulative = columnHeadsCumulative;
	tempObject.rowdataCumulative = rowdataCumulative;
	tempObject.alertColorsCumulative =alertColorsCumulative;
	tempObject.textAlignCumululative = textAlignCumululative;
	return tempObject;

};
/** @description method will return scrollbarwidth according to browser, can be overridden using script for dashboard png export **/
ExportToPPTButton.prototype.getScrollBarWidth = function() {
	/*
	var wh = getScrollBarWidth();
	return wh;
	*/
	return 0;
};

ExportToPPTButton.prototype.ConvertDivToImageForscreenshot = function() {
	var temp = this;
	var dashboardObj = temp.getDashboardObject();
	var tempWH = ((temp.m_dashboard.m_scalingenabled) ? {w: temp.m_dashboard.getAbsoluteLayout().m_ALWidth, h: temp.m_dashboard.getAbsoluteLayout().m_ALHeight} : {w: temp.m_dashboard.m_AbsoluteLayout.m_width, h: temp.m_dashboard.m_AbsoluteLayout.m_height});
	tempWH.w = tempWH.w*1 + temp.m_dashboard.getAbsoluteLayout().getBorderThickness()*2;
	tempWH.h = tempWH.h*1 + temp.m_dashboard.getAbsoluteLayout().getBorderThickness()*2;
	$(dashboardObj).css({
		'height': ($(dashboardObj).get(0).scrollHeight + temp.getScrollBarWidth() + temp.m_dashboard.getAbsoluteLayout().getBorderThickness()*2) + 'px',
		'width': ($(dashboardObj).get(0).scrollWidth + temp.getScrollBarWidth() + temp.m_dashboard.getAbsoluteLayout().getBorderThickness()*2) + 'px'
	});
	$('#TooltipDivExport' + temp.m_objectid).remove();
	/* remove timeline chart svg rect animation to avoid export issue */
	$(dashboardObj).find("svg").find(".timeSeries-stackHighlighter").find("animate").remove();
	$(dashboardObj).find("svg").find(".pointShapeColorAnimation").find("animate").remove();
	for(var i = 1; i<$(dashboardObj).find("svg").find(".pointShapeColorAnimation").length; i= i+2){
		var color =$(dashboardObj).find("svg").find(".pointShapeColorAnimation")[i-1].attributes[1].nodeValue;
		$(dashboardObj).find("svg").find(".pointShapeColorAnimation")[i].setAttribute("stop-color", color);
	}
	$(dashboardObj).find("svg").find(".pointShapeAnimation").find("animate").remove();
	this.removeExportIframe();
    
	var fileName = temp.m_filename != "" ? temp.m_filename : "Dashboard";
	var type = "image/png";

	if (isIE = false || !!document.documentMode) // If Internet Explorer
		hideBlockUILoader();
	else if (isFirefox = typeof InstallTrigger !== 'undefined') // If Firefox
		hideBlockUILoader();
	else if ((/Edge\/12./i.test(navigator.userAgent))) // IF Edge
		hideBlockUILoader();
	else
		showBlockUILoader(30000);

	var scroll = {};
	scroll.top = $(window).scrollTop();
	scroll.left = $(window).scrollLeft();
	window.scroll(0, 0);

	function cb(_canvas){
		if (isIE = false || !!document.documentMode) // If Internet Explorer
			showBlockUILoader(30000);
		else if (isFirefox = typeof InstallTrigger !== 'undefined') // If Firefox
			showBlockUILoader(30000);
		else if ((/Edge\/12./i.test(navigator.userAgent))) // IF Edge
			showBlockUILoader(30000);

		try {
			var img = _canvas.toDataURL(type);
			var contentType = img.split(",")[0];

			contentType = contentType || '';
			var sliceSize = 512;
			var b64Data = img.split(",")[1];
			b64Data = b64Data.replace(/^[^,]+,/, '');
			b64Data = b64Data.replace(/\s/g, '');
			var byteCharacters = window.atob(b64Data);
			var byteArrays = [];

			for (var offset = 0; offset < byteCharacters.length; offset += sliceSize) {
				var slice = byteCharacters.slice(offset, offset + sliceSize);

				var byteNumbers = new Array(slice.length);
				for (var i = 0; i < slice.length; i++) {
					byteNumbers[i] = slice.charCodeAt(i);
				}

				var byteArray = new Uint8Array(byteNumbers);
				byteArrays.push(byteArray);
			}
			var blob = new Blob(byteArrays, {
				type: contentType
			});
			if (window.saveAs)
				window.saveAs(blob, fileName + ".png");
			else
				window.navigator.msSaveBlob(blob, fileName + ".png");

			$(dashboardObj).css({
				'width': tempWH.w + 'px',
				'height': tempWH.h + 'px'
			});

			/** To capture complete dashboard scroll position changed to 0-0 and set back to original **/
			window.scroll(scroll.left, scroll.top);
		} catch (e) {
			console.log(" Export to PNG Failed !");
			$(dashboardObj).css({
				'width': tempWH.w + 'px',
				'height': tempWH.h + 'px'
			});
		}
		hideBlockUILoader();
		return false;
	}
	/*
	html2canvas(dashboardObj, {
		height: ($(dashboardObj).get(0).scrollHeight + getScrollBarWidth()),
		width: ($(dashboardObj).get(0).scrollWidth + getScrollBarWidth()),
		background: "#FFFFFF",
		onrendered: function(_canvas) {
			cb(_canvas);
		}
	});
	*/
	try{
		html2canvas(dashboardObj, {
			height: ($(dashboardObj).get(0).scrollHeight + temp.getScrollBarWidth() + temp.m_dashboard.getAbsoluteLayout().getBorderThickness()*2),
			width: ($(dashboardObj).get(0).scrollWidth + temp.getScrollBarWidth() + temp.m_dashboard.getAbsoluteLayout().getBorderThickness()*2),
			backgroundColor: temp.m_exportdefaultbgcolor,
			logging: IsBoolean(dGlobals.isDevMode)
		}).then(function(canvas){
			cb(canvas);
		});
	}catch(e){
		console.log(e);
	}
};
ExportToPPTButton.prototype.ConvertDivToImageForprint = function() {
	var temp = this;
	var dashboardObj = temp.getDashboardObject();
	var fileName = temp.exportFileName ;
	var heading = this.m_pptheading;
	var subHeading = this.m_pptsubheading;
	/* remove timeline chart svg rect animation to avoid export issue */
	$(dashboardObj).find("svg").find(".timeSeries-stackHighlighter").find("animate").remove();
	$(dashboardObj).find("svg").find(".pointShapeColorAnimation").find("animate").remove();
	for(var i = 1; i<$(dashboardObj).find("svg").find(".pointShapeColorAnimation").length; i= i+2){
		var color =$(dashboardObj).find("svg").find(".pointShapeColorAnimation")[i-1].attributes[1].nodeValue;
		$(dashboardObj).find("svg").find(".pointShapeColorAnimation")[i].setAttribute("stop-color", color);
	}

	this.removeExportIframe();
	if (isIE = false || !!document.documentMode) // If Internet Explorer
		hideBlockUILoader();
	else if (isFirefox = typeof InstallTrigger !== 'undefined') // If Firefox
		hideBlockUILoader();
	else if ((/Edge\/12./i.test(navigator.userAgent))) // IF Edge
		hideBlockUILoader();
	else
		showBlockUILoader(30000);
	function cb(_canvas){
		if (isIE = false || !!document.documentMode) // If Internet Explorer
			showBlockUILoader(30000);
		else if (isFirefox = typeof InstallTrigger !== 'undefined') // If Firefox
			showBlockUILoader(30000);
		else if ((/Edge\/12./i.test(navigator.userAgent))) // IF Edge
			showBlockUILoader(30000);
		var dataUrl = _canvas.toDataURL("image/jpeg");
		var windowContent = '<!DOCTYPE html>';
		windowContent += '<html>';
		windowContent += '<head><title></title></head>';
		windowContent += '<body>';
		windowContent += '<div>' + heading + '</div>';
		windowContent += '<div>' + subHeading + '</div>';
		windowContent += '<img src="' + dataUrl + '">';
		windowContent += '</body>';
		windowContent += '</html>';
		var printWin = window.open('','','width=800,height=600');
		printWin.document.write(windowContent);
		printWin.document.close();
		printWin.moveTo(0, 0);
		printWin.resizeTo(screen.width, screen.height);
		setTimeout(function() {
			printWin.print();
			printWin.close();
		}, 250);
		hideBlockUILoader();
	};
	try{
		html2canvas(dashboardObj, {
			height: ($(dashboardObj).get(0).scrollHeight),
			width: ($(dashboardObj).get(0).scrollWidth),
			backgroundColor: temp.m_exportdefaultbgcolor,
			logging: IsBoolean(dGlobals.isDevMode)
		}).then(function(canvas){
			cb(canvas);
		});
	}catch(e){
		console.log(e);
	}
	/*var win = window.open();
	win.document.write('<html><title>' + this.m_pptheading + '</title><body>' + content + '</body></html>');
	var document_focus = false;
	$(document).ready(function() {
		win.window.print();
		document_focus = true;
	});
	setInterval(function() {
		if (IsBoolean(document_focus)) {
			win.window.close();
		}
	}, 0);*/
};

/** @description method will get filters present in data service from DB**/
ExportToPPTButton.prototype.downloadServiceData = function(serviceId) {
	var temp = this;
	// service intializaton for getting data 
	var url = req_url.designer.vieweditqueryservice,
	reqData = {};
	reqData["from"] = 0;
	reqData["rows"] = 9999;
	reqData.serviceId = serviceId;
	var
	requestSuccessFn = function(respData, success) {
		respData = getDecryptedResponse(respData);
    	if (respData) {
    		var resp = respData.queryServices;
            if (resp && resp.success) {
                temp.setFilterDiv(respData);
            }
    	}
    },
    requestFailedFn = function(data_gws, success) {
     	alertPopUpModal({ type: "error", message: "Failed to load filters", timeout: '3000' });
    };
    showLoader();
	this.webServiceCall(url, reqData, requestSuccessFn, requestFailedFn);
};

/** @description Will check for filters and draw modal popup for filter values*/
ExportToPPTButton.prototype.setFilterDiv = function(dataset) {
	var isFilter = this.parseQueryForFilter(dataset.queryServices.queryService.query);
	this.selectedServiceDetails = dataset;
	if(isFilter) {
		this.drawFilters();
	} else {
		this.downloadToCsv(dataset, "");
	}
};
/** @description Will display modal popup for filter values */
ExportToPPTButton.prototype.drawFilters = function() {
	var temp = this;
    $("#FilterPopUp" + temp.m_objectid).remove();
    $("#transparenBGDiv" + temp.m_objectid).remove();
    
    var transparenBGDiv = this.createTransparentDiv();
    var div = this.createFilterPopupDiv();
    // header div for filter popup
    var headerDiv = document.createElement("div");
    $(headerDiv).css({
    	"width": "100%",
    	"height": "20%",
    	"background-color": "#006684"
    })
    var headerContent = "<span style='float: left; padding: 8px; color: #ffffff;'> Enter Filter Values </span>   <span class='bdmenuicon icons bd-close close-modalPopUp'  title='Close' style='float: right; padding: 8px; color: #ffffff; cursor: pointer;'></span>" 
    headerDiv.innerHTML = headerContent;
    div.appendChild(headerDiv);
    // body div for filter popup
    var bodyDiv = document.createElement("div");
    $(bodyDiv).css({
    	"width": "100%",
    	"height": "60%",
    	"background-color": "#ffffff",
    	"max-height": "120px",
    	"overflow-y": "auto"
    });
    div.appendChild(bodyDiv);
    for(var i = 0 ; i < this.queryFilter.length; i++) {
    	var li = this.createList(this.queryFilter[i].title);
    	bodyDiv.appendChild(li);
    }
    // footer div for filter popup
    var footerDiv = document.createElement("div");
    $(footerDiv).css({
    	"width": "100%",
    	"height": "20%",
    	"background-color": "#eaeaea",
    	"padding": "3px"
    });
    var footerContent = "<button class='filterSaver-DelPopUpBtns close-modalPopUp' style='background:rgb(255,87,34); float: right;'>Cancel</button> <button class='filterSaver-DelPopUpBtns' id='saveFilters'style='background-color: #006684; float: right;'> Continue </button>"
    footerDiv.innerHTML = footerContent;
    div.appendChild(footerDiv);
    
    transparenBGDiv.appendChild(div);
    $("#dialogdiv").append(transparenBGDiv);
    this.selectedFilters = {};
    $(div).find("#saveFilters").on("click", function(e) {
        $("#FilterPopUp" + temp.m_objectid).find("li").each(function(index) {
        	temp.selectedFilters[$(this).find("label")[0].title] =  $(this).find("input")[0].value;
        })
        $(transparenBGDiv).remove();
        temp.downloadToCsv(temp.selectedServiceDetails, JSON.stringify(temp.selectedFilters));
    });
    $(div).find(".close-modalPopUp").on("click", function(e) {
        $(transparenBGDiv).remove();
    });
};
/** @description method Will create div for transparent div for filter */
ExportToPPTButton.prototype.createTransparentDiv = function() {
	var temp = this;
	var transparenBGDiv = document.createElement("div");
    transparenBGDiv.setAttribute("id", "transparenBGDiv" + temp.m_objectid);
    var h = $(".window").height();
    $(transparenBGDiv).css({
    	"width": "100%",
    	"height": (h + 10) + "px",
    	"background-color": "rgba(0,0,0,0.1)",
    	"position": "absolute",
    	"left": "0px",
    	"top": "0px"
    });
    return transparenBGDiv;
};
/** @description method Will create div for filter popup */
ExportToPPTButton.prototype.createFilterPopupDiv = function() {
	var temp = this;
	var div = document.createElement("div");
    div.setAttribute("id", "FilterPopUp" + temp.m_objectid);
    $(div).css({
    	"width": "60%",
    	"height": "200px",
    	"position": "absolute",
    	"left": "20%",
    	"top": "15%",
    	"box-shadow": "0 5px 15px rgba(0,0,0, 0.5)"
    });
    return div;
};
/** @description method Will create list in body for filter popup */
ExportToPPTButton.prototype.createList = function(value) {
	var li = document.createElement("li");
	$(li).css({
        "background": "rgba(255, 255, 255, 1)",
        "height": "25px",
        "width": 100 + "%",
        "border-radius": "2px",
        "padding": "2px 4px 2px 4px",
        "float": "left",
        "list-style": "none",
        "overflow": "hidden",
        "margin-top": "2px",
        "border": "none",
        "box-shadow": "rgba(0, 0, 0, 0.13) 0px 1px 2px 0px, rgba(0, 0, 0, 0.02) 0px 0px 0px 1px"
    });
	
	var label = document.createElement("label");
	label.innerHTML = value;
	label.title = value;
	label.style.font = "normal" + " " + "normal" + " " + 14 * this.minWHRatio() + "px " + selectGlobalFont("'Raleway', sans-serif");
	$(label).css({
		"width": "50%",
		"text-align": "left",
		"padding": "2px",
		"display": "inline",
		"float": "left",
	    "white-space": "nowrap",
	    "text-overflow": "ellipsis",
	    "overflow": "hidden"
	});
	var textfield = document.createElement("input");
	textfield.type = "text";
	$(textfield).css({
		"height": "21px",
        "width": "50%",
        "padding": "2px",
        "display": "inline"
	});
	li.appendChild(label);
	li.appendChild(textfield);
	
	return li;
};
/** @description method for checking whether filters are present in data service query */
ExportToPPTButton.prototype.parseQueryForFilter = function(query) {
	var matches, ctr, size, filters;
	var isFound = false;

	matches = query.split(/\@([^@\s]+)\@/);
	ctr = 1;
	size = matches.length;
	filters = [];

	for (; ctr < size; ctr += 2) {
	    var key = matches[ctr];
	    var isMandatory = false;
	    if (key != undefined) {
	        isMandatory = (key.charAt(0) !== '' && key.charAt(0) === '_');
	    }
	    filters.push({
	        mandatory: isMandatory,
	        title: isMandatory ? key.substring(0, key.length) : key,
	        value: ""
	    });
	    isFound = true;
	}
	this.queryFilter = filters;

	return isFound;
}
/** @description method for exporting csv with/without filters */
ExportToPPTButton.prototype.downloadToCsv = function(dataset, filter) {
	var dwdurl;
	dwdurl = "//"
		+ bizviz_rest_cfg.domain
		+ (bizviz_rest_cfg.port == "" ? "" : ":"
		+ bizviz_rest_cfg.port)
		+ "/cxf"
		+ "/csvparser"
		+ "?token="
		+ BIZVIZ.SDK.getAuthInfo().authToken
		+ "&queryServiceName="
		+ dataset.queryServices.queryService.nividhQueryName;
	
	if( filter !== "" ) {
		dwdurl += "&filters=" + filter; 
	}
	
	window.open(dwdurl, "_self")
	$('#dialogdiv').dialog("destroy");
};
ExportToPPTButton.prototype.ConvertDivToImageForexcel = function(componentsIdArray, value) {
	var temp = this;
	var wb = new Workbook();
	/** Boolean changed to int as if last component is having no data, download will not happen **/
	var isDownloadable = 0;
	var file_name = (this.m_pptheading) ? this.m_pptheading : "Dashboard";
	showBlockUILoader(30000);
	this.m_titleArray = [];
	var count = 1;
	/**added m_excelsheet variable for downloading all components data in one sheet BDD-883**/
	if (temp.m_excelsheet != "single") {
	    for (var comp = 0; comp < temp.m_dashboard.m_widgetsArray.length; comp++) {
	        if (this.m_dashboard.m_widgetsArray[comp].m_repeaterCharts !== undefined && this.m_dashboard.m_widgetsArray[comp].m_repeaterCharts.length > 0) {
	            for (var rcomp = 0; rcomp < this.m_dashboard.m_widgetsArray[comp].m_repeaterCharts.length; rcomp++) {
	                var component = temp.m_dashboard.m_widgetsArray[comp].m_repeaterCharts[rcomp];
	                this.showChartData = new ShowChartData(component);
	                // added if/else conditions for exporting repeater charts from export window for the token BDD-725
	                if (IsBoolean(component.m_isDataSetavailable) && !IsBoolean(component.m_isEmptySeries) && (componentsIdArray === undefined || componentsIdArray.indexOf(temp.m_dashboard.m_widgetsArray[comp].m_repeaterCharts[rcomp].m_objectid) > -1)) {
	                    try {
	                        isDownloadable++;
	                        var data = this.getExcelData(component);
	                        var sheetName = component.m_referenceid;
	                        try {
	                            sheetName = temp.getSheetNameForComponent(component, wb.Sheets, value);
	                            if (this.m_titleArray.indexOf(sheetName) > -1) {
	                                sheetName = sheetName + count;
	                                count++;
	                            }
	                            this.m_titleArray.push(sheetName);
	                        } catch (e) {
	                            sheetName = component.m_referenceid;
	                        }
	                        sheetName = this.getStringARSC(sheetName);
	                        wb.SheetNames.push(sheetName);
	                        wb.Sheets[sheetName] = sheet_from_array_of_arrays(data);
	                    } catch (e) {
	                        console.log(e);
	                    }
	                }
	            }
	        } else {
	            var component = temp.m_dashboard.m_widgetsArray[comp];
	            this.showChartData = new ShowChartData(component);
	            if (IsBoolean(component.m_isDataSetavailable) && !IsBoolean(component.m_isEmptySeries) && (componentsIdArray === undefined || componentsIdArray.indexOf(temp.m_dashboard.m_widgetsArray[comp].m_objectid) > -1)) {
	                try {
	                    isDownloadable++;
	                    var data = this.getExcelData(component);
	                    var sheetName = component.m_referenceid;
	                    try {
	                        sheetName = temp.getSheetNameForComponent(component, wb.Sheets, value);
	                        if (this.m_titleArray.indexOf(sheetName) > -1) {
	                            sheetName = sheetName + count;
	                            count++;
	                        }
	                        this.m_titleArray.push(sheetName);
	                    } catch (e) {
	                        sheetName = component.m_referenceid;
	                    }
	                    sheetName = this.getStringARSC(sheetName);
	                    wb.SheetNames.push(sheetName);
	                    wb.Sheets[sheetName] = sheet_from_array_of_arrays(data);
	                } catch (e) {
	                    console.log(e);
	                }
	            }
	        }
	    }
	} else {
	    sheetName = this.m_excelsheetname;
	    var arr = [];
	    //arr[0] = [];
	    for (var comp = 0; comp < temp.m_dashboard.m_widgetsArray.length; comp++) {
	        var component = temp.m_dashboard.m_widgetsArray[comp];
	        this.showChartData = new ShowChartData(component);
	        if (this.m_dashboard.m_widgetsArray[comp].m_repeaterCharts !== undefined && this.m_dashboard.m_widgetsArray[comp].m_repeaterCharts.length > 0) {
	            for (var rcomp = 0; rcomp < this.m_dashboard.m_widgetsArray[comp].m_repeaterCharts.length; rcomp++) {
	                var component = temp.m_dashboard.m_widgetsArray[comp].m_repeaterCharts[rcomp];
	                this.showChartData = new ShowChartData(component);
	                // added if/else conditions for exporting repeater charts from export window for the token BDD-725
	                if (IsBoolean(component.m_isDataSetavailable) && !IsBoolean(component.m_isEmptySeries) && (componentsIdArray === undefined || componentsIdArray.indexOf(temp.m_dashboard.m_widgetsArray[comp].m_repeaterCharts[rcomp].m_objectid) > -1)) {
	                    var l = arr.length;
	                    arr[l] = [];
	                    arr[l]["0"] = [];
	                    arr[l]["0"] = component.m_referenceid; //+ "" + (rcomp + 1)
	                    isDownloadable++;
	                    var data = this.getExcelData(component);
	                    arr = arr.concat(data);
	                    arr[arr.length] = [];
	                }
	            }
	        } else if (IsBoolean(component.m_isDataSetavailable) && !IsBoolean(component.m_isEmptySeries) && (componentsIdArray === undefined || componentsIdArray.indexOf(temp.m_dashboard.m_widgetsArray[comp].m_objectid) > -1)) {
	            var l = arr.length;
	            arr[l] = [];
	            arr[l]["0"] = [];
	            arr[l]["0"] = component.m_referenceid;
	            isDownloadable++;
	            var data = this.getExcelData(component);
	            arr = arr.concat(data);
	            arr[arr.length] = [];
	        }
	    }
	    wb.SheetNames.push(sheetName);
	    wb.Sheets[sheetName] = sheet_from_array_of_arrays(arr);
	}
	if (isDownloadable > 0) {
	    downloadXLSX(wb, file_name);
	} else {
	    alertPopUpModal({
	        type: 'error',
	        message: "Error occurred. No data available to download",
	        timeout: '3000'
	    });
	}
	hideBlockUILoader();
};
ExportToPPTButton.prototype.getExcelData = function(component) {
	 var data = [];
     var columns = [];
     var columnHeads = this.showChartData.getColumnHeads();
     for (var i = 0; i < columnHeads.columnHeads.length; i++) {
         columns[i] = this.getFormattedExcelHeader(columnHeads.columnHeads[i].title);
     }
     data.push(columns);
     for (var i1 = 0; i1 < component.getDataProvider().length; i1++) {
         var rows = [];
         for (var j = 0; j < columnHeads.columnNames.length; j++) {
             var val = component.getDataProvider()[i1][columnHeads.columnNames[j].field];
             rows[j] = this.getFormattedData(val);
         }
         data.push(rows);
     }
    return data;
};
ExportToPPTButton.prototype.getFormattedExcelHeader = function(val) {
	try{
		return (""+val).split("<br>").join("").split("/n").join("").split("\n").join("");
	}catch(e){
		return val;
	}
};
ExportToPPTButton.prototype.getFormattedData = function(val) {
	if (val == undefined || val === "") {
		/** return empty for _blank and undefined values **/
		return "";
	} else if (isNaN(val) || val == null) {
		/** return same value for string, null, date type values **/
		return val;
	} else {
		/** return number for numeric value with or without single/double quotes **/
		return val * 1;
	}
};
ExportToPPTButton.prototype.getSheetNameForComponent = function(component, wbSheets, value) {
	var name;
	if (IsBoolean(value)) {
		name = this.getStringARSC(component.m_scrnshotsheetname);
		if ((component.m_scrnshotsheetname === "" || wbSheets.hasOwnProperty(name))) {
			if(IsBoolean(component.m_enablehtmlformate.title)){
				var tempDiv = document.createElement("div");
				tempDiv.innerHTML = component.m_title.m_formattedDescription;
				var title = tempDiv.textContent;
				var titlename = title.substring(0, 28);
				return titlename;
			} else {
				var title = (component.getTitle().getDescription() === "") ? "No title specified" : component.formattedDescription(component, component.getTitle().getDescription());
				var titlename = title.substring(0, 28);
				return titlename;
			}
		} else {
			return name;
		}
	} else {
		name = this.getStringARSC(component.m_scrnshotsheetname);
		return (component.m_scrnshotsheetname === "" || wbSheets.hasOwnProperty(name)) ? name + "_" + component.m_referenceid : name;
	}
};
ExportToPPTButton.prototype.getStringARSC = function(str) {
	return (str) ? (str.toString()).replace(/[^a-z0-9\s]/gi, '').replace(/[_\s]/g, ' ') : str;
};
ExportToPPTButton.prototype.ConvertDivToImageForbvzx = function() {
	showBlockUILoader(30000);
	var dJson = JSON.stringify({
		"dashboardJson": sdk.getDashboardJSON()
	});
	if (isIE = /*@cc_on!@*/ false || !!document.documentMode) {
		//To handle IE issue
		var blobObject = new Blob([dJson]);
		window.navigator.msSaveBlob(blobObject, this.m_filename + '.bvzx');
	} else if (isSafari = Object.prototype.toString.call(window.HTMLElement).indexOf('Constructor') > 0) {
		// If Safari
		var uri = "data:application/...," + encodeURIComponent(dJson);
		location.replace(uri);
	} else {
		var blob = new Blob([dJson], {
			type: 'text/plain'
		});
		var url = URL.createObjectURL(blob);
		$("#exportAnchor").remove();
		var link = document.createElement('a');
		link.setAttribute('id', 'exportAnchor');
		link = document.body.appendChild(link);
		link.setAttribute('download', this.m_filename + ".bvzx");
		link.setAttribute('href', url);
		$(link)[0].click();
		$("#exportAnchor").remove();
	}
	hideBlockUILoader();
};
//# sourceURL=ExportToPPTButton.js
