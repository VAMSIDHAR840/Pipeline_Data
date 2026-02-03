export const data = [
    {
        route: "/home",
        routeName: "pipelineAllData.toolTip.home",
        header: "pipelineAllData.sameNames.welcome",
        icon: "home",
        id: "home",
    },
    {
        route: "/dashboard",
        routeName: "pipelineAllData.toolTip.overview",
        header: "pipelineAllData.headerData.pipeline",
        icon: "dashboard",
        id: "dashboard",
    },
    {
        routeName: "pipelineAllData.sameNames.create",
        header: "Create",
        icon: "add",
        id: "create",
    },
    {
        route: "/jobs",
        routeName: "pipelineAllData.toolTip.jobs",
        header: "pipelineAllData.toolTip.jobs",
        icon: "library_books",
        id: "jobs",
        search: 'pipelineAllData.sameNames.job_search',
        hideSearch: false,
    },
    {
        route: "/pipelines",
        routeName: "pipelineAllData.toolTip.pipeline",
        header: "pipelineAllData.toolTip.pipeline",
        icon: "list",
        id: "pipelines",
        search: 'pipelineAllData.sameNames.pipeline_search',
        hideSearch: false,
    },
    {
        route: "/scheduler",
        routeName: "pipelineAllData.toolTip.scheduler",
        header: "pipelineAllData.headerData.scheduler",
        icon: "schedule",
        id: "scheduler",
        search: 'pipelineAllData.sameNames.scheduler_search',
        hideSearch: false
    },
    {
        route: "/cannelClusterEvents",
        routeName: "pipelineAllData.toolTip.data_Channel",
        header: "pipelineAllData.headerData.data_Channel",
        img: "assets/images/welcomepage/kafka_blue.svg",
        id: "cannelClusterEvents"
    },
    {
        route: "/trash",
        routeName: "pipelineAllData.toolTip.trash",
        header: "pipelineAllData.headerData.trash",
        icon: "delete",
        id: "trash",
        search: 'pipelineAllData.sameNames.pipeline_search',
        hideSearch: false,
        buttons: [
            {
                action: "refresh",
                icon: "refresh",
                class: "editor-btns editor-btn-biz",
                tooltip: "pipelineAllData.headerData.refresh_Trash",
                hidden: false
            }
        ]
    },
    {
        route: "/settings",
        routeName: "pipelineAllData.toolTip.settings",
        header: "pipelineAllData.headerData.pipeline_s",
        icon: "settings",
        id: "settings",
    }
]