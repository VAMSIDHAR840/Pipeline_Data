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
    
    function fnBizVizCoreService($q, sdk){
		var self = this;
		self.initializeSDK = function(cfg) {
			sdk.init(cfg);
		};
		
		self.getUserObject = function(){
			var authInfo = sdk.getAuthInfo();
			
			return {
				image: "shared/resources/img/user-image.jpeg",
				fullName: authInfo.user.fullName,
				email: authInfo.user.emailID,
				userName: authInfo.user.userName
			};
		}
		
		self.doLogOut = function() {
			var reqData, authInfo;
			var reqDef = $q.defer();
			
			authInfo = sdk.getAuthInfo();
			if( authInfo && authInfo.user ) {
				reqData = {
					userid: authInfo.user.id,
					token: authInfo.authToken
				};
			}
			
    		sdk.secureRequest(req_url.auth.logout, reqData)
				.then(function(resp) {
					reqDef.resolve(resp);
				},
				function(resp) {
					reqDef.resolve(resp);
				});
    		return reqDef.promise;
		}
		
		self.getMenuPermissions = function() {
			var permList, menuList, ctr, size, targetOption, menuMap;
			var permissions = BIZVIZ.SDK.getAuthInfo().permissions || [];
			
			menuMap		= {};
			permList	= JSON.parse(JSON.stringify( permissions ) );
			
			permList.push({ "id": 1, "name": "Home", "pKey": 1 });
			permList.push({ "id": 2, "name": "Story", "pKey": 2 });
			permList.push({ "id": 3, "name": "Data Catalog", "pKey": 100200});

			function getAppUrl(appInfo) {
				return appRootPath + appInfo.url;
			}
			
			function getMenuIcon(appInfo) {
				return "shared/resources/img/app-icons/" + appInfo.icon;
			}
			
			ctr = 0;
			size = permList.length;
			for(; ctr < size; ctr++) {
				var pKey = permList[ctr].pKey;
				var appInfo = bvz_app_config.apps[pKey];
				if (appInfo !== undefined && appInfo !== null) {
					menuMap[permList[ctr].pKey] = {
							"icon": getMenuIcon( appInfo ),
							"title": appInfo.title,
							"href": getAppUrl( appInfo ),
							"target": appInfo.target
						};
				}
			}
			
		    menuList = [];
		    ctr = 0;
			size = bvz_app_config.appOrder.length;
			for(; ctr < size; ctr++) {
				if( menuMap[ bvz_app_config.appOrder[ctr] ] ) {
					menuList.push( menuMap[ bvz_app_config.appOrder[ctr] ] );
				}
		    }
			/*menuList.push({
				"icon": "shared/resources/img/app-icons/bdb-notebook.svg",
				"title": "Notebook",
				"href": "https://dev.bdb.ai/notebook/index.html",
				"target": "_self"
			})*/
			return menuList;
		}
		
		self.getNotificationSocket = function() {
			var authInfo = sdk.getAuthInfo();
			
			return {
    			"type": "add",
    			"key": authInfo.user.id.toString(),
    			"token": authInfo.authToken,
    			"userinfo": authInfo.user.id.toString()
    		};
		}
		
		self.getNotificationList = function() {
			var reqDef = $q.defer();
    		var reqData ={
    			consumerName : "BIZVIZNOTIFICATION",
    			serviceName : "getUnreadMessages"
    	    };
			
    		sdk.secureRequest(req_url.notification.pluginService, reqData)
				.then(function(resp) {
					var list = [];
					if(resp && resp.success) {
						list = resp.notificationList || [];
					}
					reqDef.resolve(list);
				},
				function(resp) {
					reqDef.resolve(resp);
				});
    		return reqDef.promise;
		}
		
	}
    
    function fnGetDecryptedObject(resp) {
		var decryptedText;
		var authInfo = BIZVIZ.SDK.getAuthInfo();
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
	}
    
    function fnListController(CoreService) {
    	var self = this;
    	self.enabledHomeIcons = window['app_brand_cfg']['enableHomeIcons'];
    	var cfg = window.bizviz_rest_cfg;
    	CoreService.initializeSDK(cfg);

    	self.notificationHead = "0 Notifications";
    	self.notifications = [];
    	self.notificationCount;
    	self.notificationHref = appRootPath + "home/#/notifications";
    	self.isClicked;
    	self.isExtraCount = false;
    	self.logoUrl = "shared/brand/images/BIZVIZ_logo.png?v=" + window['appBuildVersion'];
    	function getUnreadNotification(){
    		try{
    			var exampleSocket = new WebSocket(window.bizviz_camelwebsocket);
        		var  socketcfg = CoreService.getNotificationSocket(); 
        		exampleSocket.onopen = function (event) {
        			exampleSocket.send(JSON.stringify(socketcfg));
        		};
        		exampleSocket.onmessage = function (event) {
        			var resp;
        			try {
        				resp = fnGetDecryptedObject(event.data);
        				resp = JSON.parse(resp);
        			} catch(err) {
        				resp = [];
        			}
        			renderNotification(resp, true);
        		};
    		} catch(err) {
    			resp = [];
    		}
    		CoreService.getNotificationList()
    			.then(function(list) {
    				renderNotification(list, true)
    			}, function() {
    				renderNotification([], false)
    			});
    	}
    	function renderNotification(list, status) {
    		self.isExtraCount = list.length>999?true:false;
    		self.notificationCount = self.isExtraCount?999:list.length;
    		
    		self.notifications = ( list.length > 3 ) ? list.splice(0, 3) : list;
    		self.notificationHead = "Last " + self.notifications.length + " Notifications";
    		self.isClicked = self.notificationCount>0?true:false;
		}
    	
    	/* Notification Initilization */
    	getUnreadNotification();
    	
    	self.openHelp = function() {
    		window.open(app_brand_cfg.helpLink || "http://bdbizviz.com/documentation.html", "_blank");
    	};

    	self.openHelpPage = function(path) {
    		var helpLink = window['app_brand_cfg']['help'] ;
    	    if(helpLink){
    	      switch(path){
    	        case 'bdn':
    	          helpLink = helpLink['bdn']
    	          break;
    	        case 'video':
    	            helpLink = helpLink['video']
    	            break;
    	        case 'legal':
    	            helpLink = helpLink['legal']
    	            break;
    	        case 'contact':
    	            helpLink = helpLink['contact']
    	            break;
    	        default:
    	            helpLink = helpLink['docs'];
    	      }
    	    }else{
    	      helpLink = window['app_brand_cfg'].helpLink;
    	    }
    	     window.open( helpLink, '_blank');
    	};
    	
    	self.logout = function() {
    		CoreService.doLogOut()
				.then(function() {
					localStorage.clear();
		    		sessionStorage.clear();
		    		sessionStorage.setItem('sso_login_url',window['sso_url']);
					window.location.href = appRootPath + 'home/#/signin';
				}, function() {
					localStorage.clear();
		    		sessionStorage.clear();
		    		sessionStorage.setItem('sso_login_url',window['sso_url']);
					window.location.href = appRootPath + 'home/#/signin';
				});
    	};
    	
    	self.myaccountHref = appRootPath + "home/#/myaccount";
    	self.aboutHref = appRootPath + "home/#/home/welcome";
    	self.searchHref = appRootPath + "home/#/home/global-search";
    	self.user = CoreService.getUserObject();
    	
    	self.menuList = CoreService.getMenuPermissions();
    	self.help = app_brand_cfg.help;
    	
    	/**
    	 * This function is added to add any functionality on clicking app icons on toolbar*/
    	self.setModuleVariables = function(moduleObj){
    		/**
    		 * when predictive app icon is clicked to load predictive home page, 
    		 * we are setting "currentPredictiveWorkspace"  sessionStorage variable */
    		if(moduleObj.href.indexOf("predictive/index.html")>0){
    			window.sessionStorage.setItem("currentPredictiveWorkspace","mainmenu");
    		}else{
    			/* do nothing */
    		}
    	};
    }
    
    function fnToolbarDir() {
		return {
			scope: {
				appTitle: "@appTitle"
			},
			templateUrl : 'shared/app/template/toolbar.view.html?v=3.8.0.build000',
			controller : ['BizVizCoreService', fnListController],
			controllerAs: "vm"
		}
	}
    
    function fnHelperService( $mdToast ) {
    	var self = this;
    	
    	this.lockScreen = function(){
    		angular.element(document.getElementById("screen-lock")).show();
    	}
    	this.unlockScreen= function(){
    		angular.element(document.getElementById("screen-lock")).hide();
    	}
    	
    	/*
    	 * This method is used to call synchronous ajax POST request.
    	 *
    	 * @param	message	{String}	Message to show 
    	 * @param	type	{String}	Type of message ['info', 'warning', 'error']
    	 * @return  Nothing.
    	 **/
    	this.showAlert = function(message, type) {
			$mdToast.show(
    			$mdToast.simple()
    				.textContent(message)
    				.position( 'top custom ' + (type || "info" ) )
    				.hideDelay(3000)
			);
		};
    }
    
    //screen-lock

	function fnMatTooltipDir() {
		return {
			link: function (scope, element, attr) {
				tippy(element[0], {
					content: attr.matTooltip || '',
					placement: attr.placement || 'bottom'
				});
			}
		}
	}

    angular
	    .module('BizVizCore', [
	      'nsPopover'
	    ])
    	.directive('bizvizToolbar',fnToolbarDir)
		.directive('matTooltip', fnMatTooltipDir)
    	.service('BizVizCoreService', ['$q', 'sdk', fnBizVizCoreService])
	    .service("Helper", ['$mdToast', fnHelperService]);
});