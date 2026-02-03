/*
 * Dependencies: AngularJS
 * 
 * Homepage: http://bdbizviz.com/
 *
 * Copyright © 2015-2020 BDB (BizViz Technologies Pvt Ltd)
 * 
 **/

(function (ctx, fn) {
	fn(ctx);
})(this, function (ctx) {
    'use strict';

    function fnRestCallService($http, $q, Helper) {
    	var restService;
    	
    	var 
    		/* sdk configuration */
    		cfg = {},
    		
    		sdk = BIZVIZ.SDK || {},
    		
    		/* service url */
    		endpoint = null,
    		
    		languagePreference,
    		
    		domainInfo = {},
    		
    		methods = {
				GET: "GET",
				POST: "POST",
				PUT: "PUT",
				DELETE: "DELETE"
    		},
    		
    		_language = {
				get: function() {
					return languagePreference;
				},
				set: function(lang) {
					languagePreference = lang;
				}
			};
    	
    	function _setConfig(config) {
    		cfg = config;
    		endpoint = cfg.domain + (cfg.port == "" ? "" : ":" + cfg.port) + "/cxf";
    	}

    	function _log(message) {
			console.log(message)
    	}
    	
    	function _error(message) {
    		console.log(message)
    	}
    	
    	function _checkInit() {
    		_error("not_initialized");
    		return false;
    	}
    	
    	function _doCustomGet(url) {
    		var def = $q.defer();
    		$http({
	    		method: methods.GET,
	    		url: url
	    	}).then(function(data) {
                def.resolve(data);
            }).catch(function() {
                def.reject(false);
            });
    		
    		return def.promise;
    	}
    	
    	function _getDomainIp() {
    		_doCustomGet(cfg.IP_URL)
    			.then(function(data) {
    				domainInfo = data;
    			},
    			function(data) {
    				_log('Faild...')
    			});
    	}
    	
    	/*function _getConfigObject() {
    		_doCustomGet("../../conf/bizviz-conf.json")
				.then(function(data) {
					var json;
					try {
						json = angular.fromJson(data);
					} catch(err) {
						json = {};
					}
				},
				function(data) {
					_log('Faild...')
				});
    	}*/
    	
    	function _getUrl(urlString) {
    		if(urlString == "/files/checkFileExists"){
    		return "http"+ (bizviz_rest_cfg.https ? "s" : "")+ "://"+ bizviz_rest_cfg.domain    + (bizviz_rest_cfg.port == "" ? "" : ":"+ bizviz_rest_cfg.port)+ "/loadfiles/cxf"+ "/files/checkFileExists"
    		}else
    		return "http" + (cfg.https ? "s" : "") + "://" + endpoint + urlString;
    	}
    	
    	function _checkAuth(){
    		return false;
    	}
    	
    	function _setReqHeader(){
    		return {
    			authtoken: window.sessionStorage.getItem('bvz_token'),
    			spacekey: _encryptText(window.sessionStorage.getItem('bvz_spacekey')),
    			userID: _encryptText(window.sessionStorage.getItem('bvz_userid')),
    			domainip: domainInfo.ip || ""
    		}
    	}

    	function _encryptText(data) {
    		var secretKey = window.sessionStorage.getItem('bvz_encryptionKey');
    		var encryptedText;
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
    	}
    	
    	function _getDecryptedObject(resp) {
    		var secretKey = window.sessionStorage.getItem('bvz_encryptionKey');
    		var decryptedText;
    		if( secretKey && resp ) {
    			var key, decryptedData, decryptedText;
    			var isString = false;
    			key = CryptoJS.enc.Base64.parse(secretKey);
    			try {
    				if(typeof resp === 'string' || resp instanceof String) {
    					resp = JSON.parse( resp );
    					isString = true;
    				}
    				if( resp.data ) {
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
    	}
    	
    	function _init(config) {
			_setConfig(config);
			_getDomainIp();
//			_getConfigObject();
			
			_init = function () {
				_log("messages.warnings.already_initialized");
			};
			_checkInit = function () {
				return true;
			};
		}
    	function _getAuthInfo() {
    		var authInfo;
    		try {
    			authInfo = JSON.parse( window.sessionStorage.getItem('bvz_authInfo') ) || {};
    		} catch(err) {
    			authInfo = {};
    		}
    		return authInfo;
		}
    	function _clearAuthInfo() {}
    	function _resetAuthInfoProp(key, value) {}

    	function _doRequest(url, lcfg, reqData) {
    		_checkInit();
    		var def = $q.defer();
    		$http(
				angular.merge({}, lcfg, {
					url: _getUrl(url),
					headers: {
						'Content-Type': 'application/x-www-form-urlencoded'
					},
					transformRequest: function(obj) {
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
				          str = _encryptText(str.join("&"));
				          return str;
					},
					data: reqData
				})
			).then(function(data, status) {
				data = _getDecryptedObject(data.data);
				def.resolve(data);
			}).catch(function(data, status) {
				Helper.unlockScreen();
				
				switch (status) {
			    	case 200:
			    	case 204: break;
			    	case 500:
			        case 404:
			        	BIZVIZ.SDK.Auth.internalErrorOccured(status);
			            break;
			        case 304:
			        	BIZVIZ.SDK.Auth.initSession();				// Session Exipred
			        	break;
			        case 305:
			        	BIZVIZ.SDK.Auth.pemissionDenied();
			        	return null;
			        case -1: return null;
			    }
				def.reject(false);
			});
    		
    		return def.promise;
    	}
    	
    	function _doPost(url, reqData) {
    		var lcfg = {method: methods.POST};
    		return _doRequest(url, lcfg, reqData);
    	}
    	function _dmDoRequest() {}
    	function _doSecurePost(url, reqData) {
    		var lcfg = {
    			method: methods.POST,
    			headers: _setReqHeader()
    		};
    		
    		reqData["spacekey"] = window.sessionStorage.getItem('bvz_spacekey');

    		return _doRequest(url, lcfg, reqData);
    	}
    	function _doSecureTextPost(url, reqData) {
    		var lcfg = {
    			method: methods.POST,
    			headers: _setReqHeader(),
    			transformResponse: [function (data) {
    				return data;
    			}]
    		};
    		
    		reqData["spacekey"] = window.sessionStorage.getItem('bvz_spacekey');

    		return _doRequest(url, lcfg, reqData);
    	}
    	function _doCustomPost(url, headers, reqData) {
    		var lcfg = {
    			method: methods.POST,
    			headers: headers
    		};
    		return _doRequest(url, lcfg, reqData);
    	}
    	function _doSyncSecurePost() {}
    	function _doSecureFileUpload(url, reqData) {
    		_checkInit();
    		var def = $q.defer();
    		
    		reqData.append("token", window.sessionStorage.getItem('bvz_token'));
    		reqData.append("spacekey", window.sessionStorage.getItem('bvz_spacekey'));
    		
    		$http({
				url: _getUrl(url),
				method: methods.POST,
				headers: {
					authtoken: window.sessionStorage.getItem('bvz_token'),
	    			spacekey: window.sessionStorage.getItem('bvz_spacekey'),
	    			userID: window.sessionStorage.getItem('bvz_userid'),
	    			domainip: domainInfo.ip || "",
					'Content-Type': undefined
				},
				data: reqData
			}).then(function(data, success) {
				data = _getDecryptedObject(data);
				def.resolve(data);
			}).catch(function() {
				 def.reject(false);
			});
    		
    		return def.promise;
    		
    	}
    	
    	function _doSecuresFileUploadWithOutToken(url, reqData) {
    		_checkInit();
    		var def = $q.defer();
    		
    		reqData.append("spacekey", window.sessionStorage.getItem('bvz_spacekey'));
    		
    		$http({
				url: _getUrl(url),
				method: methods.POST,
				headers: {
					authtoken: window.sessionStorage.getItem('bvz_token'),
	    			spacekey: window.sessionStorage.getItem('bvz_spacekey'),
	    			userID: window.sessionStorage.getItem('bvz_userid'),
	    			domainip: domainInfo.ip || "",
					'Content-Type': undefined
				},
				data: reqData
			}).then(function(data, success) {
				data = _getDecryptedObject(data.data);
				def.resolve(data);
			}).catch(function() {
				 def.reject(false);
			});
    		
    		return def.promise;
    		
    	}


    	function _doGet() {}
    	
    	function _checkPermission(pKey) {
    		return sdk.checkPermission(pKey)
    	}
    	
    	restService = {
    		init: _init,
    		getAuthInfo: _getAuthInfo,
    		clearAuthInfo: _clearAuthInfo,
    		resetAuthInfoProp: _resetAuthInfoProp,
    		checkPermission: _checkPermission,
			requestServer: _doPost,
			dmRequestServer: _dmDoRequest,
			secureRequest: _doSecurePost,
			secureTextRequest: _doSecureTextPost,
			customRequest: _doCustomPost,
			secureSyncRequest: _doSyncSecurePost,
			secureFileUpload: _doSecureFileUpload,
			secureFileUploadWithOutToken: _doSecuresFileUploadWithOutToken,
			doGetRequest: _doGet,
			language: _language
    	};
    	
    	return restService;
    }
   
    angular
    	.module('BizVizCore')
	    .service("sdk", ['$http', '$q', 'Helper', fnRestCallService])
});