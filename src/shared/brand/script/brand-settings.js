/*********************** Branding Properties ***********************/

var app_brand_cfg = {

	appTitle: "BDB: Decision Platform",
	
	copyright: "Copyright © 2015-2024 BDB (BizViz Technologies Pvt Ltd)",
	
	appShortName: 'BDB',
	
	releaseDate :'2020-02-13T09:58:33.528Z',
	
	appVersion :'9.0',
	
	/* Login Page: Welcome Message */
	welcomeMessage: {
		h1: "Welcome",
		h2: "to BDB Decision platform",
		list: [
			"Big Data Pipeline Framework",
			"Dashboard Designer",
			"ETL (Self-Service Data Preparation)",
			"Predictive and Prescriptive Workbench",
			"Self-Service BI (Business Story)",
			"Social Media Browser",
			"Sentiment Analysis",
			"Survey",
			"Forms"
		]
	},
	
    welcomeContents: [
    {
        url: "https://partnerhealthscorecard.com/video/intro.mp4",
        type: "video",
        alt: "Introductory Video",
        enable: false
    },
    {
        url: "shared/brand/images/about/Design_1.png",
        type: "png",
        alt: "Next Gen Data Visualization and Mobility",
        enable: true
    },
    {
        url: "shared/brand/images/about/Design_2.png",
        type: "png",
        alt: "Serverless Big Data Pipeline Lambda Architecture",
        enable: true
    },
    {
        url: "shared/brand/images/about/Design_3.png",
        type: "png",
        alt: "Data Simulation",
        enable: true
    }
    /*{
        url: "shared/brand/images/about/Design_4.png",
        type: "png",
        alt: "Evolve Your Data with BDB",
        enable: true
    }*/
],

	/* Login Page: Logo description */
	logoDescription: "Decision Platform",
	
	authTypeOptions: [
		{label: "Enterprise", value: "ep"},
		{label: "Windows AD", value: "ad"},
		{label: "CA PPM", value: "ca"},
		{label: "AWS Cognito", value: "awscognito"}
	],

	helpLink: "http://bdbizviz.com/docs.html",
	help: {
		"docs": "//bdb.ai/docs",
		"bdn": "//bdn.bdb.ai/forumdisplay.php",
		"video": "//youtube.com/channel/UCULLlZStpxxRrkolUdf1I1g",
		"legal": "//bdb.ai/privacy-policy"
	},
	
	/** HTML template to configure pre-loader message for dashboard **/
	dashboardLoaderMessage: '<span>Please wait !</span> <br> <span class=bvz-loader-bdb-text>BDB</span> <span> dashboard is loading</span>',
	/** Background color to set in loader overlay **/
	dashboardLoaderOverlayBackground: '#2dc3e8',
	dashboardLoaderOverlayAlpa: '0.2',
	enableHomeIcons: {
			apps: true, 
			notification: true, 
			help: true, 
			profile: true, 
			dataSearch: true
		},
	enablePredictiveIcons: {
		help: false
		
	},
	enableDesignerIcons: {
		Help : true
	},
	catalogDisclaimer: { 
		message: "The Data Catalogue is presently provided as a Beta service. Service reliability, accuracy and performance may be compromised. We welcome your feedback at",
		link: "support@bdb.ai"
	}
};

var bvz_app_config = {
	apps: {
		1: {
	    	icon: "bdb-home.svg", target: "_self", url: "home/#/home/document", title: "Home"
	    },
		10005: {
			icon: "bdb-admin.svg", target: "_self", url: "home/#/admin", title: "Admin"
		},
		10001: {
			icon: "bdb-user-mgmt.svg", target: "_self", url: "home/#/users", title: "Security"
		},
		
		10002: {
			icon: "bdb-datacenter.svg", target: "_self", url: "datacenter/index.html", title: "Data Center"
		},
		
		10017: {
			icon: "bdb-etl.svg", target: "_blank", url: "etl/index.html", title: "E T L"
		},

		100110: {
			icon: "bdb-cleansing.svg", target: "_blank", url: "dataprep/index.html", title: "Data Preparation"
		},
		
		10008: {
			icon: "bdb-designer.svg", target: "_blank", url: "designer/views/designer/designhome.html", title: "Designer"
		},
	    2: {
	    	icon: "bdb-story.svg", target: "_self", url: "home/#/home/action/createstory", title: "Report"
	    },
		10010: {
			icon: "bdb-pa.svg", target: "_self", url: "predictive/index.html", title: "Data Science Workbench"
		},

		10075: {
			icon: "bdb-pipeline.svg", target: "_blank", url: "datapipeline/index.html", title: "Data Pipeline"
		},
		10195: {
			icon: "bdb-form.svg", target: "_self", url: "forms/index.html", title: "Forms"
		},
		10013: {
			icon: "bdb-survey.svg", target: "_blank", url: "survey/views/survey/index.html#/", title: "Survey"
		},

		10016: {
			icon: "bdb-smb.svg", target: "_self", url: "smb/index.html", title: "Social Media Browser"
		},
		10004: {
			icon: "bdb-geo.svg", target: "_self", url: "geospatial/index.html", title: "Geo Spatial"
		},
		10015: {
			icon: "bdb-sa.svg", target: "_self", url: "textanalyzer/index.html", title: "Textanalyzer"
		},
		10018: {
			icon: "bdb-play.svg", target: "_self", url: "play/index.html", title: "Play"
		},
		100113: {
			icon: "bdb-edge.svg", target: "_self", url: "edge/index.html", title: "Edge"
		},
		1100113: {
			icon: "bdb-notebook.svg", target: "_blank", url: "notebook/index.html", title: "DS Lab"
		},
		100200: {
			icon: "Data_Catalog_Search.svg", target: "_self", url: "home/#/home/datacatalog",	 title: "Data Catalog"
		},

	},
	appOrder: [
	  1,       // Home
	  10005,   // Admin
	  10001,   // User
	  
	  10002,   // Data Center
	  100110,  // Data Cleansing
	  1100113, // DS Lab

	  10075,   // Data Pipeline
	  10008,   // Designer
	  2,       // Story

	  10195,   // BDB Forms
	  10010,   // Predictive
	  10017,   // Data Preparation


	  10013,   // Survey
	  100113, // Edge

	  10016,   // Social Media
	  10004,   // GeoSpatial
	  10015,   // Sentiments
	  10018,   // Play
	  100200,		//Catlogue

	]
};

bvz_language_list = ['en-US', 'hi-IN', 'ar'];
bvz_default_language = "en-US";
bvz_language_dir = {
	"en-US": "ltr",
	"hi-IN": "ltr",
	"ar": "rtl"
};
var headerSettings={
	headerBar:true,
	sideBar:true,
	docFilterIcons:true,
	myAccount:true,
	about:true,
	signOut:true,
	signOuturl:"default"
}

/*******************************************************************/
/******************** Branding Support Scripts *********************/
/*******************************************************************/
document.title = app_brand_cfg.appTitle;

