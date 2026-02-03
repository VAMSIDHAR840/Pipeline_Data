/* 
 * Dependencies: jQuery
 * 
 * Homepage: http://bdbizviz.com/
 *
 * Copyrights © 2015-2020 BDB (BizViz Technologies Pvt Ltd)
 * 
 */

(function () {
	window.BIZVIZ = window.BIZVIZ || {};
	BIZVIZ.UTIL = BIZVIZ.UTIL || {};
	
	var UTIL = BIZVIZ.UTIL,
	
	showMessage = function(message) {
		$("#error").text(message);
	}, 
	clearMessage = function() {
		$("#error").text("");
	},
	
	formatErrorContent = function (errString) {
		var errhtml = "<span class='error'>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp<span class='errortxt'>"+errString+"</span></span>";
		return errhtml;
	},
	
	form = {
		enableForm: function(id) {
			$('#'+id+' input').prop('disabled', false);
			$('#'+id+' select').prop('disabled', false);
			$('#'+id+' textarea').prop('disabled', false);
			$('#'+id+' button').prop('disabled', false);
			$('.btn-group button').css('background-color', '#FFFFFF');
			$('.file-input-wrapper').css('background-color', '#FFFFFF');
		},
		disableForm: function(id) {
			$('#'+id+' input').prop('disabled', true);
			$('#'+id+' select').prop('disabled', true);
			$('#'+id+' textarea').prop('disabled', true);
			$('#'+id+' button').prop('disabled', true);
			$('.btn-group button').css('background-color', '#E8E8E8');
			$('.file-input-wrapper').css('background-color', '#E8E8E8');
		},
		clearForm: function (id) {
			enableForm(id);
			$("#"+id+" input").val("");
			$("#"+id+" textarea").val("");
			$("#"+id+" select option:first").attr("selected", "selected");
			$(".alert").hide();
			$(".modal-footer button").show();
			if($("#"+id).data('bootstrapValidator') != undefined) {
				$("#"+id).data('bootstrapValidator').resetForm(true);
			}
		}
	},
	bizvizWelcome = {
		noContentPage: appRootPath + "modules/home/html/landing-page.html?v=3.2.0",
		showWelcome: function() {
			$( ".bizvizWelcome" ).remove();
			var welcomePage = $('<div/>', {
				class: "bizvizWelcome",
				id: "bizvizWelcome",
			});
			$('<iframe/>', {
				class: "bizvizWelcomeFrame",
				src: bizvizWelcome.noContentPage
			}).appendTo(welcomePage);
			welcomePage.appendTo("#container-viewarea");
		},
		removeWelcome: function() {
			$("#bizvizWelcome").remove();
		}
	},
	bizvizSelect = {
		renderSelectList: function(url, action, cb) {
			if(!action.prop.isMultiselect) {
				$(action.prop.map).attr("size", "2");
				action.cfg["numberDisplayed"] = 1;
			}
			
			$(action.prop.map).multiselect(action.cfg);
			if(action.prop.autoOpen) {
				action.prop.btngrpClass += " auto-open";
			}
			$(action.prop.map).siblings().addClass(action.prop.btngrpClass);
			
			if(action.ajaxReq && (url != null)) {
				BIZVIZ.SDK.secureRequest(url, action.data, function(data, status) {
					var objList, options = [];
					if(!$.isEmptyObject(data)) {
						objList = data || [];
					}
					if(!$.isEmptyObject(action.prop.drill)) {
						$.each(action.prop.drill, function(index, drillKey) {
							objList = objList[drillKey] || [];
						});
					}
					if($.isArray(objList)) {
						$.each( objList, function (i, val) {
							options.push({
								label: val[action.prop.title] || "",
								value: val[action.prop.value] || ""
							});
						});
					} else {
						options.push({
							label: objList[action.prop.title] || "",
							value: objList[action.prop.value] || ""
						});
					}
					$(action.prop.map).multiselect('dataprovider', options);
					if(action.prop.defaultSelected) {
						$(action.prop.map).multiselect('select', action.prop.defaultSelected);
					}
					cb && cb.call();
				});
			} else {
				var objList = action.data,
					options = [];
				if($.isArray(objList)) {
					$.each( objList, function (i, val) {
						options.push({
							label: val[action.prop.title] || "",
							value: val[action.prop.value] || ""
						});
					});
				} else {
					options.push({
						label: objList[action.prop.title] || "",
						value: objList[action.prop.value] || ""
					});
				}
				$(action.prop.map).multiselect('dataprovider', options);
				if(action.prop.defaultSelected) {
					$(action.prop.map).multiselect('select', action.prop.defaultSelected);
				}
				cb && cb.call();
			}
		}
	},
	//	{
	//	header: {											// header			optional
	//		 title: "Confirm",								// header title		optional 
	//		 class: "",										// custom class		optional
	//		 closebtn: true									// true or false	optional, default true
	//	},
	//	body: {
	//		message: "Are you sure you want to Logout ?"	// message in body
	//      class: ""										// Optional
	//	},
	//	footer: {											// footer 			optional
	//		cancel: {										// cancel button	optional
	//			title: "Cancel",							// title of cancel button
	//			action: alert,								// cancel button action
	//			hidedialog: true							// true or false 	optional, default true
	//		},
	//		confirm: {										// confirm button	optional
	//			title: "Yes",								// title of confirm button
	//			action: alert,								// confirm button action
	//			hidedialog: false							// true or false 	optional, default true
	//		}
	//	}
	//}
	bizvizDialog = {
		dData: {},
		dialogOptions: function(option, optiondata) {
			bizvizDialog[option] && bizvizDialog[option].call(this, optiondata || {});
		},
		hideDialog: function() {
			$("#bizDialog").modal('hide');
			setTimeout(function(){
				$("#bizDialog").remove();
		    },500);
		},
		showDialog: function(dData) {
			if($.isEmptyObject(dData || {})) return null;
			var dialogHtml = "<div class=\"modal-dialog biz-dialog\">"
				+ "<div class=\"modal-content\">";
			if(!$.isEmptyObject(dData.header)) {
				dialogHtml += "<div class=\"modal-header ";
				dialogHtml += dData.header.class || "";
				dialogHtml += "\">";
				if(dData.header.closebtn) {
					dialogHtml += "<button type=\"button\" class=\"close\" onclick=\"BIZVIZ.UTIL.bizvizDialog('hideDialog')\" aria-hidden=\"true\">&times;</button>";
				}
				dialogHtml += "<h4 class=\"modal-title\">";
				dialogHtml += dData.header.title || "";
				dialogHtml += "</h4>";
				dialogHtml += "</div>";
			}
			dialogHtml += "<div class=\"modal-body " + (dData.body.class || "") +"\"></div>"
			+ "<div class=\"modal-footer\"></div>"
			+ "</div></div>";
			var bizDialog = $('<div/>', {
			    "id": "bizDialog",
			    "class": "modal fade",
			    "role": "dialog",
			    "aria-labelledby": "biz-dialog",
			    "aria-hidden": true,
			    "data-backdrop": "static",
			    "html": dialogHtml
			});	
			
			var preference;
			try {
				preference = BIZVIZ.SDK.getAuthInfo().preference.themeID;
			} catch( err ) {
				preference = {
					navBarBGColor: "#E9E9E9",
					headerTextAndIconColor: "#000000"
				};
			}
			bizDialog.find(".modal-header").css({
				"background-color": preference.navBarBGColor || "#E9E9E9",
				"color": preference.headerTextAndIconColor || "#000000"
			});
			
			if(!$.isEmptyObject(dData.body)) {
				if(!$.isEmptyObject(dData.body.message)) {
					var dialogBodyHtml = "<div class=\"message-wrapper\">"
						+ "<i class='col-sm-1 glyphicon glyphicon-alert biz-alert-ico'></i>"
						+ "<label class=\"col-sm-11 biz-alert-message\">"
						+ dData.body.message
						+ "</label>"
						+ "</div>";
					$( dialogBodyHtml ).appendTo(bizDialog.find("div.modal-body"));
				}
			}	
			if(!$.isEmptyObject(dData.footer)) {
				if(!$.isEmptyObject(dData.footer.cancel)) {
					var objRef = dData.footer.cancel;
					$('<button/>', {
						class: "btn btn-default",
						text: dData.footer.cancel.title,
						type: "button"
					}).on("click", function(event){
						dData.footer.cancel.action && dData.footer.cancel.action.call();
						if(dData.footer.cancel.hidedialog){
							bizvizDialog.hideDialog();
						}
					}).appendTo(bizDialog.find("div.modal-footer"));
				}
				if(!$.isEmptyObject(dData.footer.confirm)) {
					var objRef = dData.footer.confirm;
					$('<button/>', {
						class: "btn btn-primary",
						text: objRef.title,
						type: "button"
					}).on("click", function(event){
						dData.footer.confirm.action && dData.footer.confirm.action.call();
						if(dData.footer.confirm.hidedialog){
							bizvizDialog.hideDialog();
						}
					}).appendTo(bizDialog.find("div.modal-footer"));
				}
			} else {
				bizDialog.find("div.modal-footer").hide();
			}
			bizDialog.appendTo("body").modal('show');
		},
		showAlert: function(rData) {
			var msgHtml, msgclass, message;
			
			if($("#bizDialog").length == 0) {
				var dialogHtml = "<div class=\"modal-dialog\">"
					+ "<div class=\"modal-content\">"
					+ "<div class=\"modal-header "
					+ "\">"
					+ "<button type=\"button\" class=\"close\" aria-hidden=\"true\">&times;</button>"
					+ "<h4 class=\"modal-title\">"
					+"Screenshot"
					+ "</h4>"
					+ "</div>"
					+ "<div class=\"modal-footer\"></div>"
					+ "</div></div>";
				var bizDialog = $('<div/>', {
				    "id": "bizDialog",
				    "class": "modal fade",
				    "role": "dialog",
				    "aria-labelledby": "biz-dialog",
				    "aria-hidden": true,
				    "data-backdrop": "static",
				    "html": dialogHtml
				});

				bizDialog.appendTo("body").modal('show');
				
				$("#bizDialog .modal-header button").on("click", function(event){
					rData.action && rData.action.call();
					
					BIZVIZ.UTIL.bizvizDialog('hideDialog');
				});
				
			}
			
			if(!$.isEmptyObject(rData)) {
				msgclass = rData.success ? "alert-success" : "alert-warning";
				message = rData.message || "";
			} else {
				msgclass = "alert-warning";
				message = "Invalid Operation !";
			}
			msgHtml = "<div class=\"alert text-center " 
				+ msgclass
				+ "\">"
				+ "<strong>"
				+ message
				+ "</strong>"
				+ "</div>";
			
			if( rData.modalTitle ) {
				$("#bizDialog .modal-title").text( rData.modalTitle );
			}
			
			if((rData.container || "") == "body") {
				$("#bizDialog .modal-body").html(msgHtml);
				$("#bizDialog .modal-footer").hide();
			} else {
				$("#bizDialog .modal-footer").html(msgHtml);
				$("#bizDialog .modal-footer .btn").hide();
				$("#bizDialog .modal-footer").show();
			}
		}
	};
	
	window.BIZVIZ.UTIL = {
		bizvizLoader: function(status) {
			if(status == "show") {
				$('.loader').fadeIn(100);
			} else {
				$('.loader').fadeOut(500);
			}
		},
		fnHideLoader: function() {
		    $('.loader').fadeOut(500);
		},
		fnHideLoaderWithDuration: function(duration) {
		    $('.loader').fadeOut(duration);
		},
		fnShowLoader: function() {
		    $('.loader').fadeIn(100);
		},
		fnShowLoaderWithDuration: function(duration) {
		    $('.loader').fadeOut(duration);
		},
		formatErrorContent: formatErrorContent,
		bizvizWelcome: bizvizWelcome,
		form: form,
		bizvizSelect: bizvizSelect,
		bizvizDialog: bizvizDialog.dialogOptions
	};
	
})();