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
	BIZVIZ.SDK = BIZVIZ.SDK || {};
	
	var SDK = BIZVIZ.SDK,
	methods = {
		GET: "GET",
		POST: "POST",
		PUT: "PUT",
		DELETE: "DELETE"
	},
	extensions = {},
	contentType = "application/json",
	cfg = {},
	permissions = [],
	domainip = null,
	languages = "",
	endpoint = null,
	error = function(key, values) {
		var message = messages.errors[key];
		values = values || {};
		for (var k in values) {
			message = message.replace("{" + k + "}", values[k]);
		}
		throw new Error(message);
	},
	log = function (message) {
	},
	isValid = function(value, enumeration) {
		return value && enumeration[value];
	},
	checkInit = function () {
		error("not_initialized");
	},
	setConfig = function (config) {
		cfg = config;
		endpoint = cfg.domain + (cfg.port == "" ? "" : ":" + cfg.port) + "/cxf";
	},
	
	// Deprecated
	resetAuthInfoProp = function(key, value) {},
	
	language = {
		configLang: function(cfg){
			var language = "en-US";
				try {
					language = window.supportedLangList[0];
					if(navigator.userAgent.indexOf("Chrome") !== -1 || navigator.userAgent.indexOf("Firefox") !== -1 ) {
						language = navigator.languages[0];
					} else if( supportedLangList && supportedLangList.indexOf(language) < 0 ) {
						language = window.supportedLangList[0]; 
					}
				} catch( err ) {
					console.log("Error in getting browser language");
					language = "en-US";
				}
				
				/** Set preferred language in i18n Configuration **/
				try {
					if(cfg && cfg.params && cfg.params.lang !== undefined) {
						window["i18n"] && i18n.load(language, null, {
							src: cfg.params.lang
						});
					}
				} catch(e) {
					console.log(e);
					console.log("Error in setting language to i18n ");
				}
				
				/** If Browser Language is set different then allowed language, set En-US as default **/
				try{
					if (bvz_language_list && bvz_language_list.indexOf(language) == -1) {
						language = 'en-US';
					}
					/** TODO BP-4369 parent.bvz_language_list might break in cross-origin env **/
					if (parent.bvz_language_list && parent.bvz_language_list.indexOf(language) == -1) {
						language = 'en-US';
					}
				}catch(e){
					console.log(e);
					console.log("Error in getting available languages list from Brand-Settings");
					language = 'en-US';
				}

			return language;
		},
		get: function() {
			return language;
		},
		set: function(lang) {
			language = lang;
		}
	},
	getUrl = function (urlString) {
		return "http" + (cfg.https ? "s" : "") + "://"
				+ endpoint + urlString;
	},
	// getDomainIp= function(){
	// 	if( window.location.href.search("opendocument") == -1 && window.location.href.search("dashboardhome") == -1 ) {
	// 		$.ajax({
	//     	    url: "",
	//     	    success: function(response) {
	//     	        domainip = response;
	//     	    },
	//     	    dataType: 'json',
	//     	    statusCode: {
	//     	        429: function() {
	//     	        }
	//     	    }
	//     	});
	// 	}
	// },
	
	getAuthInfo = function() {
		var authInfo;
		try {
			authInfo = JSON.parse( window.sessionStorage.getItem('bvz_authInfo') ) || {};
		} catch(err) {
			authInfo = {};
		}
		return authInfo;
	},
	
	transformRequest = function (obj) {
		var str = [];
		for(var p in obj) {
			if(Array.isArray(obj[p])) {
				for(var ctr = 0, size = obj[p].length; ctr < size; ctr ++) {
					str.push(encodeURIComponent(p) + "[]=" + encodeURIComponent(obj[p][ctr]));
				}
			} else {
				str.push(encodeURIComponent(p) + "=" + encodeURIComponent(obj[p]));
			}
		}
		return str.join("&");
	},
	
	encryptText = function(data) {
		var encryptedText;
		var secretKey = window.sessionStorage.getItem('bvz_encryptionKey');
		
		if( secretKey && data ) {
			var key, encData;
			data = data.toString();
			try {
				key = CryptoJS.enc.Base64.parse(secretKey);
				encData = CryptoJS.TripleDES.encrypt(data, key, {
					mode: CryptoJS.mode.ECB
				});
				encryptedText = encData.toString();
			} catch(err) {
				encryptedText = "{}";
			}
			return encryptedText;
		} else {
			return data;
		}
	},
	
	getEncryptedObject = function(data) {
		var encryptedText;
		var secretKey = window.sessionStorage.getItem('bvz_encryptionKey');
		
		data = transformRequest(data);
		
		if( secretKey && data ) {
			var key, encData;
			try {
				key = CryptoJS.enc.Base64.parse( secretKey );
				encData = CryptoJS.TripleDES.encrypt(data, key, {
					mode: CryptoJS.mode.ECB
				});
				encryptedText = encData.toString();
			} catch(err) {
				encryptedText = "{}";
			}
			return encryptedText;
		} else {
			return data;
		}
	},
	
	setReqHeader = function () {
		var dip="";
		if(domainip){
			dip=domainip.ip;
		}
		
		var spacekey = encryptText(window.sessionStorage.getItem('bvz_spacekey'));
		var userid = encryptText(window.sessionStorage.getItem('bvz_userid'));
		
		return {
			authtoken: window.sessionStorage.getItem('bvz_token'),
			spacekey: spacekey,
			userID: userid,
			domainip:dip
		}
	},
	
	addSpaceKeyRef = function( reqData ) {
		var dataCopy = reqData.data;
		try {
			if( reqData.hasOwnProperty( "data" ) ) {
				data = JSON.parse( dataCopy );
				if( data.hasOwnProperty( "spacekey" ) ) {
					data["spaceKey"] = window.sessionStorage.getItem('bvz_spacekey');
					delete data.spacekey;
				}
				reqData.data = JSON.stringify( data );
			}
		} catch(err) {
			reqData.data = JSON.stringify( dataCopy );
		}
		return reqData; 
	},
	
	getDecryptedObject = function(resp) {
		var decryptedText;
		var secretKey = window.sessionStorage.getItem('bvz_encryptionKey');
		
		if( secretKey && resp ) {
			var key, decryptedData, decryptedText;
			var isString = false;
			try {
				if(typeof resp === 'string' || resp instanceof String) {
					resp = JSON.parse( resp );
					isString = true;
				}
				if( resp.data ) {
					key = CryptoJS.enc.Base64.parse(secretKey);
					decryptedData = CryptoJS.TripleDES.decrypt(resp.data, key, {
						mode: CryptoJS.mode.ECB
					});
					decryptedText = decryptedData.toString(CryptoJS.enc.Utf8);
					if(!isString) {
						decryptedText = JSON.parse(decryptedText);
					}
				} else {
					return resp;
				}
			} catch(err) {
				decryptedText = {};
			}
			return decryptedText
		} else {
			return resp;
		}
	},
	
	/* ajax get request */
	doGet = function (url, reqHeaders, scb, ecb) {
		reqHeaders["type"] = methods.GET;
		doCustomRequest(url, reqHeaders, scb, ecb);
	},
	doPost = function (url, reqData, cb) {
		var lcfg = {type: methods.POST};
		doRequest(url, lcfg, reqData, cb);
	},
	doSecurePost = function (url, reqData, scb, ecb) {
		var lcfg = {type: methods.POST, async: true};
		reqData["spacekey"] = window.sessionStorage.getItem('bvz_spacekey');

		reqData = addSpaceKeyRef( reqData );
		reqData = getEncryptedObject(reqData);
		
		doSecureRequest(url, lcfg, reqData, scb, ecb);
	},
	doSyncSecurePost = function (url, reqData, cb) {
		var lcfg = {type: methods.POST, async: false};
		reqData["spacekey"] = window.sessionStorage.getItem('bvz_spacekey');
		
		reqData = addSpaceKeyRef( reqData );
		reqData = getEncryptedObject(reqData);
		
		doSecureRequest(url, lcfg, reqData, cb);
	},
	doCustomPost = function (url, headers, reqData, cb) {
		var lcfg = {
			type: methods.POST,
			headers: headers
		};
		doRequest(url, lcfg, reqData, cb);
	},
	doSecureFileUpload = function (url, formData, cb) {
		var lcfg = {
			type: methods.POST,
			async: false,
			contentType: false,
			processData: false,
			crossDomain:true
		};
		formData.append("token", window.sessionStorage.getItem('bvz_token'));
		formData.append("spacekey", window.sessionStorage.getItem('bvz_spacekey'));
		doSecureRequest(url, lcfg, formData, cb);
	},
	
	doSecureFileUploadWithOutToken = function (url, formData, cb) {
		var lcfg = {
				type: methods.POST,
				async: false,
				contentType: false,
				processData: false,
				crossDomain:true
			};
			formData.append("spacekey", window.sessionStorage.getItem('bvz_spacekey'));
			doSecureRequest(url, lcfg, formData, cb);
	},

	doRequest = function (url, lcfg, reqData, cb) {
		checkInit();
		$.ajax($.extend(lcfg, {
			url: getUrl(url),
			async: true,
			data: reqData,
			crossDomain: true,
			success: function (data, status) {
				cb && cb.call(this, data, status);
			},
			error: function (error, status) {
				cb && cb.call(this, error, status);
			}
		}));
	},
	dmDoRequest = function (reqData, cb) {
		$.ajax($.extend(reqData, {
			data: reqData,
			crossDomain: true,
			success: function (data, status) {
				cb && cb.call(this, data, status);
			},
			error: function (error, status) {
				cb && cb.call(this, error, status);
			}
		}));
	},
	doSecureRequest = function (url, lcfg, reqData, cb, ecb) {
//		checkAuth();
		
		$.ajax($.extend(true, lcfg, {
			url: getUrl(url),
			data: reqData,
			crossDomain: true,
			headers: setReqHeader(),
			
			success: function (resp, status) {
				if(status == "notmodified") {
					$(".loader").fadeOut("slow");
					BIZVIZ.SDK.Auth.initSession();					// Session Exipred
				} else {
					resp = getDecryptedObject(resp);
					cb && cb.call(this, resp, status);
				}
			},
			error: function (jqXHR, status) {
				
				switch (jqXHR.status) {
			    	case 200:
			    	case 204: break;
			    	case 500:
			        case 404:
			        	BIZVIZ.SDK.Auth.internalErrorOccured(jqXHR.status);
			            break;
			        case 304:
			        	$(".loader").fadeOut("slow");
			        	BIZVIZ.SDK.Auth.initSession();				// Session Exipred
			        	break;
			        case 305:
			        	BIZVIZ.SDK.Auth.pemissionDenied();				// Session Exipred
			        	ecb && ecb.call(this, jqXHR, status);
			        	return null;
			    }
				
				//if no error call back return status  #18202
				if (jqXHR.status != 0 && !ecb) {
					cb && cb.call(this, jqXHR, status);
				}
				
//		        Error Call back if given it should be called.
//		        useful to show custom message in a module or proceed with their next steps
		        ecb && ecb.call(this, jqXHR, status);
			}
		}));
	},
	
	/* General ajax request can customize for any type of call */
	doCustomRequest = function (url, lcfg, scb, ecb) {
		$.ajax($.extend(true, lcfg, {
			url: url,
			success: function (data, status) {
				scb && scb.call(this, data, status);
			},
			error: function (jqXHR, status) {
		        ecb && ecb.call(this, jqXHR, status);
			}
		}));
	},
	formatErrorContent = function (errString) {
		var errhtml = "<span class='error'>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp<span class='errortxt'>"+errString+"</span></span>";
		return errhtml;
	},
	loadHtml = function (page,div, cb) {
		checkInit();
		$(div).text("");
		$.ajax({
			url: page,
			cache: false,
			error: function(jqXHR, exception) {
				var msg="";
				if (jqXHR.status === 0) {
					msg =(formatErrorContent('It looks like you may have a network problem.\n Please check your internet connection.'));
				} else if (jqXHR.status == 404) {
					msg =(formatErrorContent('Requested page not found. [404]'));
				} else if (jqXHR.status == 500) {
					msg =(formatErrorContent('Internal Server Error [500].'));
				} else if (exception === 'parsererror') {
					msg =(formatErrorContent('Requested JSON parse failed.'));
				} else if (exception === 'timeout') {
					msg =(formatErrorContent('Time out error.'));
				} else if (exception === 'abort') {
					msg =(formatErrorContent('Ajax request aborted.'));
				} else {
					msg =(formatErrorContent('Uncaught Error.\n' + jqXHR.responseText));
				}
				$(div).html(msg);
				cb && cb.call(this, false);
			},
			success: function(html){
				$(div).html( html );
				window["i18n"] && i18n.changeLanguage.call(this, div + " ");
				$(".loader").fadeOut("slow");
				cb && cb.call(this, true);
			}
		});
	},
	getHtml = function (page, cb) {
		checkInit();
		$.ajax({
			url: page,
			cache: false,
			error: function(jqXHR, exception) {
				var msg="";
				if (jqXHR.status === 0) {
					msg =(formatErrorContent('It looks like you may have a network problem.\n Please check your internet connection.'));
				} else if (jqXHR.status == 404) {
					msg =(formatErrorContent('Requested page not found. [404]'));
				} else if (jqXHR.status == 500) {
					msg =(formatErrorContent('Internal Server Error [500].'));
				} else if (exception === 'parsererror') {
					msg =(formatErrorContent('Requested JSON parse failed.'));
				} else if (exception === 'timeout') {
					msg =(formatErrorContent('Time out error.'));
				} else if (exception === 'abort') {
					msg =(formatErrorContent('Ajax request aborted.'));
				} else {
					msg =(formatErrorContent('Uncaught Error.\n' + jqXHR.responseText));
				}
				cb && cb.call(this, false, msg);
			},
			success: function(html){
				cb && cb.call(this, true, html);
			}
		});
	},
	
	checkPermission = function(pKey) {
		var authInfo = getAuthInfo();
		return ( authInfo.user.userType === 1 || permissions.indexOf(pKey) !== -1 );
	},
	
	updatePermission = function(list) {
		permissions = list || [];
	},
	fnGetDecryptedObject = function(resp) {
		var decryptedText;
		var authInfo = getAuthInfo();
		if( authInfo.key && resp ) {
			var key, decryptedData, decryptedText;
			var isString = false;
			try {
				if(typeof resp === 'string' || resp instanceof String) {
					resp = JSON.parse( resp );
					isString = true;
				}
				if( resp.data ) {
					key = CryptoJS.enc.Base64.parse(authInfo.key);
					decryptedData = CryptoJS.TripleDES.decrypt(resp.data, key, {
						mode: CryptoJS.mode.ECB
					});
					decryptedText = decryptedData.toString(CryptoJS.enc.Utf8);
					if(!isString) {
						decryptedText = JSON.parse(decryptedText);
					}
				} else {
					return resp;
				}
			} catch(err) {
				decryptedText = {};
			}
			return decryptedText
		} else {
			return resp;
		}
	};

	window.BIZVIZ.SDK = {
		init: function ($, config, cb) {
			setConfig(config);
			//getDomainIp();
			window.BIZVIZ.SDK.init = function () {
				log(messages.warnings.already_initialized);
			};
			checkInit = function () {
				return true;
			};
			cb && cb();
		},

		getAuthInfo: getAuthInfo,
		
		resetAuthInfoProp: resetAuthInfoProp,
		
		checkPermission: checkPermission,
		updatePermission: updatePermission,
		
		requestServer: doPost,
		dmRequestServer: dmDoRequest,
		secureRequest: doSecurePost,
		customRequest: doCustomPost,
		secureSyncRequest: doSyncSecurePost,
		loadContent: loadHtml,
		getHtmlContent: getHtml,
		secureFileUpload: doSecureFileUpload,
		secureFileUploadWithOutToken : doSecureFileUploadWithOutToken,
		doGetRequest: doGet,
		clearAuthInfo: function() {
			authInfo = {};
		},
		language: language,
		
		encryption: {
			getDecryptedObject: fnGetDecryptedObject
		}
	}
})();