/* 
 * Dependencies: jQuery, jStorage, bizviz-sdk
 * 
 * Homepage: http://bdbizviz.com/
 *
 * Copyrights © 2015-2020 BDB (BizViz Technologies Pvt Ltd)
 * 
 */

(function() {
	window.messages = {
		an_error_occurred : "Error!",
		errors : {
			not_implemented : "Not implemented",
			not_authenticated : "Not Authenticated",
			not_initialized : "You must call WTAPP.SDK.init($,cfg) with jQuery and a configuration object.",
			invalid_callback : "Callback must be a function.",
			unexpected_parameters : "Unexpected parameters sent to {method}.",
			parameters_notfound: "REQUIRED PARAMETER NOT FOUND",
			unexpected_error: "Ivalid Token. Please try after some time.",
			no_network: "Please Check your Internet Connection",
			status: {
				404: "Internal Server Error!",
				500: "Internal Server Error!",
				common: "Network Error, Please Verify Your Internet Connection!",
				305: "Access denied. Contact your administrator.",
				306: "Unsecured service: Permission deniend."
			}
		},
		warnings : {
			already_initialized : "WARNING: Already initialized, duplicate initialization attempt.  Initialization cannot be performed twice."
		},
		Auth : {
			logout_success : "Logout Successfully!",
		}
	}
	
	window.supportedLangList = ["en-US"];
	
})();

(function () {
	
	window.cfg = {};
	
	var sdk = BIZVIZ.SDK,
	
	setAuthDetails = function(token) {
//		$.jStorage.set("bizviz-token", token);
	},
	getAuthDetails = function() {
		return localStorage.getItem( 'bvz_token' ) || null;
	},
	cleanAuthDetails = function() {
//		$.jStorage.deleteKey("bizviz-token");
	},
	clearMessage = function() {
		$("#error").text("");
	},
	fnHideLoader = function() {
	    $('.loader').fadeOut(500);
	},
	fnShowLoader = function() {
	    $('.loader').fadeIn(100);
	},
	
	initlogin = function() {
		// TODO Lite - if new module being supported in LITE, please add support for session out case as below:
		let route = 'signin';
		if (sessionStorage.getItem("bvz_authInfo") && JSON.parse(sessionStorage.getItem("bvz_authInfo")).user.lite === true) {
			route = 'lite-preview';
		}
		
		localStorage.removeItem('bvz_token');
		
		window.location.href = appRootPath
			+ 'home/#/' + route + '?returnUrl='
			+ encodeURIComponent( window.location.pathname + window.location.hash )
			+ '&redirect=true';
	},
	
	// Parse Script src: Return parameters
	parseScript = function( script ) {								
		try {
			var scriptSrc = $('script[src*="'+script+'"]')[0] || "", 
				query = scriptSrc.src.replace(/^[^\?]+\??/,''),
				Params = {};
			if ( ! query ) {
				return Params;	// return empty object
			}
			var Pairs = query.split(/[;&]/);
			for ( var i = 0; i < Pairs.length; i++ ) {
				var KeyVal = Pairs[i].split('=');
				if ( ! KeyVal || KeyVal.length !== 2 ){
					continue;
				}
				var key = unescape( KeyVal[0] );
				var val = unescape( KeyVal[1] );
				val = val.replace(/\+/g, ' ');
				Params[key] = val;
			}
   			return Params;
		} catch (e) {
			return {};			 // return empty object
		}
	},
	
	// Parse page url: Return parameters
	getParameterValues = function (param) {							
		var url = window.location.href.slice(
			window.location.href.indexOf('?') + 1).split('&');
		for (var i = 0; i < url.length; i++) {
			var urlparam = url[i].split('=');
			if (urlparam[0] === param) {
				return urlparam[1];
			}
		}
	},
	
	getPermissionList = function(user, cb) {
		var moduleName = "";
		if( window.location.pathname.indexOf("datacenter") !== -1 ) {
			moduleName = "DATASOURCE_MODULE";
		} else if( window.location.pathname.indexOf("users") !== -1 ) {
			moduleName = "USER_MODULE";
		}
		
		if( moduleName !== "" && user.user.userType !== 1 ) {
			BIZVIZ.SDK.secureRequest("/permission/getPermissionsByCatagory", {
				"category": moduleName
			}, function(resp, status) {
				var pKeyList = [];
				if( resp && resp.users && resp.users.permissions ) {
					pKeyList = $.map(resp.users.permissions, function(obj){return obj.pKey});
				}
				BIZVIZ.SDK.updatePermission(pKeyList);
				
				cb && cb.call(this);
			});
		} else {
			cb && cb.call(this);
		}
	};
	
	setSessionStorage = function( authInfo ){
		authInfo.authToken = localStorage.getItem('bvz_token');
		
		window.sessionStorage.setItem('bvz_encryptionKey', authInfo.key || '');
		window.sessionStorage.setItem('bvz_spacekey', authInfo.spaceKey);
		window.sessionStorage.setItem('bvz_userid', authInfo.user.id);
		window.sessionStorage.setItem('bvz_token', authInfo.authToken);
		window.sessionStorage.setItem('bvz_domainip', '');
		
		window.sessionStorage.setItem('bvz_authInfo', JSON.stringify(authInfo) );
	}
	
	loginSuccess = function(data, status, cb) {
		switch (cfg.params.pagetype) {
			case "home":
			case "plugin":
					if(!$.isEmptyObject(data["users"] || {})) {
						
						setSessionStorage( data["users"] );
						
						getPermissionList(data["users"], function() {
							cb && cb.call(this, data["users"]["success"] || false);
						});
						
					} else {
						cleanAuthDetails();
						cb && cb.call(this, false);
					}
					break;
			default:
					initlogin();
					fnHideLoader();
					break;
		};
		
	},
	
	sdk.Auth = {
		checkAuthDetails: function(cb) {
			var status = getAuthDetails() != null ? true : false;
			cb && cb.call(this, status);
		},
		checkAuth: function(cb) {
			var authToken = getAuthDetails();
			if(authToken != null) {
				var data = { token: authToken };
				sdk.requestServer(req_url.auth.getUserInfoByToken, data, function(data, status) {
					if(!$.isEmptyObject(data["users"] || {}) && data["users"]["user"] && data["users"]["success"]) {
						data["users"]["authToken"] = authToken;

						// Updating Drive order
						var lt = data.users.trees || [];
						var dir = [], ctr = 0, size = lt.length;
						for(; ctr < size; ctr++) {	
							switch(lt[ctr].type){
								case "drive": dir[0] = lt[ctr]; break;
								case "shared_folder": dir[1] = lt[ctr]; break;
								case "system": dir[3] = lt[ctr]; break;
								case "share_with_me": dir[2] = lt[ctr]; break;
							}
						}
						data.users.trees = dir;
						
						loginSuccess(data, status, cb);
					} else {
						cleanAuthDetails();
						cb && cb.call(this, false);
					}
				});
			} else {
				cleanAuthDetails();
				cb && cb.call(this, false);
			}
			
		},
		logout: function() {
			var authInfo = BIZVIZ.SDK.getAuthInfo();
			if( !$.isEmptyObject( authInfo ) ) {
				var data = {
					userid: authInfo.user.id,
					token: authInfo.authToken
				};
				sdk.requestServer(Urls.Auth.logout, data, function() {
				
				});
			}
			
			// TODO Lite - if new module being supported in LITE, please add support for session out case as below:
            let route = 'signin';
            if (sessionStorage.getItem('bvz_authInfo') && JSON.parse(sessionStorage.getItem('bvz_authInfo')).user.lite === true) {
                route = 'lite-preview';
            }
			localStorage.clear();
			sessionStorage.clear();
			sessionStorage.setItem('sso_login_url',window['sso_url']);
			window.location.href = appRootPath + 'home/#/' + route;
		},
		pemissionDenied: function() {
			alert( "Access denied!\nYou do not have permission for the selected task. Please, contact the administrator." );
			fnHideLoader();
			
			/*sdk.loadContent("../../core/app/views/error.html?v=3.5.0.build000", "#genericmodal-form ", function(status) {
				if(status) {
					$("#initsessionbtn").click(function() {
						Enabling the Form fields
						$('form input').prop('disabled', false);
						$('form select').prop('disabled', false);
						$('form textarea').prop('disabled', false);
						$('form button').prop('disabled', false);
						$('.btn-group button').css('background-color', '#FFFFFF');
						$('.file-input-wrapper').css('background-color', '#FFFFFF');
					});
					$('#genericmodal-form #contextalerterror').text("You do not have permission for the selected task. Please, contact the administrator.");
					$('#genericModalLabel').text("Access denied!");
					$('.modal-footer button').show();
					$('.modal-body').show();
					$('#genericModal').modal('show');
					fnHideLoader();
				}
			});*/
		},
		internalErrorOccured: function() {
			alert( "Error !\n" + ( messages.errors.status[status] || messages.errors.status.common ) );
			fnHideLoader();
			
			/*sdk.loadContent("../../views/home/error.html?v=3.5.0.build000", "#genericmodal-form ", function(status) {
				if(status) {
					$("#initsessionbtn").click(function() {
						Enabling the Form fields
						$('form input').prop('disabled', false);		
						$('form select').prop('disabled', false);
						$('form textarea').prop('disabled', false);
						$('form button').prop('disabled', false);
						$('.btn-group button').css('background-color', '#FFFFFF');
						$('.file-input-wrapper').css('background-color', '#FFFFFF');
					});
					$('#genericmodal-form #contextalerterror').text(messages.errors.status[status] || messages.errors.status.common);
					$('#genericModalLabel').text("Error !");
					$('.modal-footer button').show();
					$('.modal-body').show();
					$('#genericModal').modal('show');
					fnHideLoader();
				}
			});*/
		},
		getPageType: function() {
	        return cfg.params.pagetype;
	    },
	    checkSessionValidity: function() {
	    	var curToken = getAuthDetails() || "",
				sdkToken = sdk.getAuthInfo().authToken || "";
			if(curToken === "") {
				sdk.Auth.logout();
			} else if((sdkToken !== "") && (curToken !== sdkToken)) {
				window.location.reload();
			}
	    },
	    
	    initSession: function() {
	    	
	    	if( window.location.href.indexOf('/signin') == -1 ) {
	    		alert('Session Expired Please Login Again');
	    		initlogin();
	    	}
	    	
			/*if( $("iframe#reinitSession").length != 0 ) {
				return null;
			}
			
			var sessionOutUrl = "./shared/app/template/session.html?v=3.5.0.build000";
			sdk.loadContent( sessionOutUrl, "#genericmodal-form", function(status) {
				if(status) {
					$("#initsessionbtn").click(function() {
						window.location.href = appRootPath
							+ '/home/#/signin?returnUrl='
							+ encodeURIComponent( window.location.pathname + window.location.hash )
							+ '&redirect=true';
					});
					$('#genericModalLabel').text("Session Expired");
					$('.modal-footer button').show();
					$('.modal-body').show();
					$('#genericModal').modal('show');
					fnHideLoader();
				}
			});*/
		}
	};

	function setHomePage() {
		if($("#genericmodal-form").length === 0 ) {
			var htmlString = "<div class=\"modal fade\" id=\"genericModal\" tabindex=\"-1\" role=\"dialog\" aria-labelledby=\"genericModalLabel\" aria-hidden=\"true\" data-backdrop=\"static\">"
				+ "<div class=\"modal-dialog\">"
				+ "<div class=\"modal-content\">"
				+ "<div class=\"modal-header\">"
				+ "<button type=\"button\" class=\"close\" data-dismiss=\"modal\" aria-hidden=\"true\">&times;</button>"
				+ "<h4 class=\"modal-title\" id=\"genericModalLabel\"></h4>"
				+ "</div>"
				+ "<input type=\"hidden\" id=\"genericsaveType\" value=\"\"/>"
				+ "<div class=\"modal-body\" id=\"genericmodal-form\"></div>"
				+ "</div>"
				+ "</div>"
				+ "</div>"
			$("body").append(htmlString);
		}
	}
	
	$(document).ready(function() {
		cfg["params"] = parseScript("bizviz-init.js");

		BIZVIZ.SDK.language.set( BIZVIZ.SDK.language.configLang(cfg) );

		sdk.init($, bizviz_rest_cfg, function() {
			switch (cfg.params.pagetype) {
				case "home": {

					cfg["pathRef"] = "";
					sdk.Auth.checkAuth(function(status) {
						if(status) {
							if( (cfg.params.callback || "") !== "") {
								window[cfg.params.callback]();
							}
							
							/* Session check on focus */
							$(window).focus(function() {
								var currentToken = window.localStorage.getItem('bvz_token');
								var sessionToken = window.sessionStorage.getItem('bvz_token');
								
								var currentUserid = window.localStorage.getItem('bvz_userid');
							    var sessionUserid = window.sessionStorage.getItem('bvz_userid');
								
								if( !currentToken ) {
									initlogin();
								} else if( sessionToken &&  ( currentToken != sessionToken ) ) {
									
									if( currentUserid && sessionUserid && ( currentUserid != sessionUserid ) ) {
					                    window.location.href = appRootPath + homeContextRoot + '#/document';
					                } else {
					                	window.location.reload();
					                }
					                
					            }
								
								
							});
							
						} else {
							initlogin();
						}
					});
					
					setHomePage();
					
				} break;
				case "plugin": {
					
				    cfg["pathRef"] = "../../../";
                    sdk.Auth.checkAuth(function(status) {
                    	
                        if(status) {
                            if( (cfg.params.callback || "") !== "") {
                                window[cfg.params.callback]();
                            }
                            
                            /* Session check on focus */
							$(window).focus(function() {
								var currentToken = window.localStorage.getItem('bvz_token');
								var sessionToken = window.sessionStorage.getItem('bvz_token');
								
								if( !currentToken ) {
									initlogin();
								} else if( sessionToken &&  ( currentToken != sessionToken ) ) {
									if( diffUserCallback && typeof( diffUserCallback ) === "function" ) { 
									   diffUserCallback.call( this );
									}
								}
								
							});
							
                        } else {
                        	initlogin();
                        }
                    });
                    
				} break;
				case "plugin": {
					
                    sdk.Auth.checkAuth(function(status) {
                    	
                        if(status) {
                            if( (cfg.params.callback || "") !== "") {
                                window[cfg.params.callback]();
                            }
                            
                            /* Session check on focus */
							$(window).focus(function() {
								var currentToken = window.localStorage.getItem('bvz_token');
								var sessionToken = window.sessionStorage.getItem('bvz_token');
								
								if( !currentToken ) {
									initlogin();
								} else if( sessionToken &&  ( currentToken != sessionToken ) ) {
									if( diffUserCallback && typeof( diffUserCallback ) === "function" ) {
										diffUserCallback.call( this );
									}
								}
								
							});
							
                        } else {
                        	initlogin();
                        }
                    });
                    
				} break;
				
				case "unsecured": {
					
					if( (cfg.params.callback || "") !== "") {
                        window[cfg.params.callback]();
                    }
                    
				} break;
				
				default:
					break;
			};
		});
		
	});
	
})();