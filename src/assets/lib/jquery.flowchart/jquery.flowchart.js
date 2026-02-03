$(function () {
    // the widget definition, where "custom" is the namespace,
    // "colorize" the widget name
    $.widget("flowchart.flowchart", {
        // default options
        options: {
            canUserEditLinks: true,
            canUserMoveOperators: true,
            data: {},
            distanceFromArrow: 3,
            defaultOperatorClass: 'flowchart-default-operator',
            defaultLinkColor: '#bebcbc',
            defaultSelectedLinkColor: 'var(--biz-primary-color)',
            linkWidth: 3,
            grid: 20,
            multipleLinksOnOutput: false,
            multipleLinksOnInput: false,
            linkVerticalDecal: 0,
            onOperatorSelect: function (operatorId) {
                return true;
            },
            onOperatorRightSelect: function (operatorId) {
                return true;
            },
            onOperatorUnselect: function () {
                return true;
            },
            onOperatorMouseOver: function (operatorId) {
                return true;
            },
            onOperatorMouseOut: function (operatorId) {
                return true;
            },
            onLinkSelect: function (linkId) {
                return true;
            },
            onFailureSelect: function (operatorId) {
                return true;
            },
            onIgnoreSelect: function (operatorId) {
                return true;
            },
            onLinkUnselect: function () {
                return true;
            },
            onOperatorCreate: function (operatorId, operatorData, fullElement) {
                return true;
            },
            onLinkCreate: function (linkId, linkData) {
                return true;
            },
            onOperatorDelete: function (operatorId) {
                return true;
            },
            isSelectedIsComponent: function (ev, operatorId) {
                return true;
            },
            copyComponent: function (operatorId) {
                return true;
            },
            onLinkDelete: function (linkId, forced) {
                return true;
            },
            onOperatorMoved: function (operatorId, position) {

            },
            onAfterChange: function (changeType) {

            }
        },
        data: null,
        objs: null,
        maskNum: 0,
        linkNum: 0,
        operatorNum: 0,
        lastOutputConnectorClicked: null,
        selectedOperatorId: null,
        selectedFailure: null,
        selectedIgnore: null,
        selectedLinkId: null,
        positionRatio: 1,
        globalId: null,
        nearestInNode: null,

        // the constructor
        _create: function () {
            if (typeof document.__flowchartNumber == 'undefined') {
                document.__flowchartNumber = 0;
            } else {
                document.__flowchartNumber++;
            }
            this.globalId = document.__flowchartNumber;
            this._unitVariables();

            this.element.addClass('flowchart-container');

            this.objs.layers.links = $('<svg class="flowchart-links-layer"></svg>');
            this.objs.layers.links.appendTo(this.element);

            this.objs.layers.operators = $('<div class="flowchart-operators-layer unselectable"></div>');
            this.objs.layers.operators.appendTo(this.element);

            // svg for left component auto connect 
            var autoLeftShape = this._createAutoLink("0", "0", "0", "0");
            this.objs.layers.autoLinkLeft = $('<svg class="flowchart-auto-left-link"></svg>');
            this.objs.layers.autoLinkLeft.appendTo(this.element);
            this.objs.layers.autoLinkLeft[0].appendChild(autoLeftShape);
            this.objs.autoLinkLeft = autoLeftShape;

            // svg for right component auto connect 
            var autoRightShape = this._createAutoLink("0", "0", "0", "0");
            this.objs.layers.autoLinkRight = $('<svg class="flowchart-auto-right-link"></svg>');
            this.objs.layers.autoLinkRight.appendTo(this.element);
            this.objs.layers.autoLinkRight[0].appendChild(autoRightShape);
            this.objs.autoLinkRight = autoRightShape;

            this.objs.layers.temporaryLink = $('<svg class="flowchart-temporary-link-layer"></svg>');
            this.objs.layers.temporaryLink.appendTo(this.element);

            var shape = document.createElementNS("http://www.w3.org/2000/svg", "line");
            shape.setAttribute("x1", "0");
            shape.setAttribute("y1", "0");
            shape.setAttribute("x2", "0");
            shape.setAttribute("y2", "0");
            shape.setAttribute("stroke-dasharray", "6,0");
            shape.setAttribute("stroke-width", "4");
            shape.setAttribute("stroke", "#bebcbc");
            shape.setAttribute("fill", "none");
            this.objs.layers.temporaryLink[0].appendChild(shape);
            this.objs.temporaryLink = shape;

            this._initEvents();
            if (typeof this.options.data != 'undefined') {
                this.setData(this.options.data);
            }
        },

        // drawing lines for auto connect svg
        createAutoLinkConnection: function (data, positions) {
            if (data.left) {
                this.objs.layers.autoLinkLeft.show();
                var position = this.getConnectorPosition(data.left.type.UiId, data.left.node.out, 0);
                var x = position.x + position.width;
                var y = position.y;
                this.objs.autoLinkLeft.setAttribute('x1', x.toString());
                this.objs.autoLinkLeft.setAttribute('y1', y.toString());
                this.objs.autoLinkLeft.setAttribute('x2', (positions.left - 10).toString());
                this.objs.autoLinkLeft.setAttribute('y2', positions.top.toString());
            } else {
                this.objs.layers.autoLinkLeft.hide();
            }
            if (data.right) {
                this.objs.layers.autoLinkRight.show();
                var position = this.getConnectorPosition(data.right.type.UiId, 'input_0', 0);
                var x = position.x;
                var y = position.y;
                this.objs.autoLinkRight.setAttribute('x1', (positions.left + 60).toString());
                this.objs.autoLinkRight.setAttribute('y1', positions.top.toString());
                this.objs.autoLinkRight.setAttribute('x2', x.toString());
                this.objs.autoLinkRight.setAttribute('y2', y.toString());
            } else {
                this.objs.layers.autoLinkRight.hide();
            }
        },

        // create svg for auto connect
        _createAutoLink: function (x1, y1, x2, y2) {
            var autoShape = document.createElementNS("http://www.w3.org/2000/svg", "line");
            autoShape.setAttribute("x1", x1);
            autoShape.setAttribute("y1", y1);
            autoShape.setAttribute("x2", x2);
            autoShape.setAttribute("y2", y2);
            autoShape.setAttribute("stroke-dasharray", "4,4");
            autoShape.setAttribute("stroke-width", "3");
            autoShape.setAttribute("stroke", "#aeaeae");
            autoShape.setAttribute("fill", "none");
            return autoShape
        },

        // heightlight component for failure event 
        hightLightComponent: function (operatorId, type) {
            const elment = this.data.operators[operatorId].internal.els
            if (elment && elment.operator && elment.operator[0] && type) {
                elment.operator[0].style.setProperty('box-shadow', '0px 0px 8px 4px red', 'important');
                elment.operator[0].style['transition'] = '.20s ease-in-out'
            } else if (elment && elment.operator && elment.operator[0] && !type) {
                elment.operator[0].style.removeProperty('box-shadow');
            }
        },

        _unitVariables: function () {
            this.data = {
                operators: {},
                links: {}
            };
            this.objs = {
                layers: {
                    operators: null,
                    temporaryLink: null,
                    autoLinkLeft: null,
                    autoLinkRight: null,
                    links: null
                },
                linksContext: null,
                autoLinkLeft: null,
                autoLinkRight: null,
                temporaryLink: null
            };
        },

        _initEvents: function () {

            var self = this;

            this.element.mousemove(function (e) {
                var $this = $(this);
                var offset = $this.offset();
                self._mousemove((e.pageX - offset.left) / self.positionRatio, (e.pageY - offset.top) / self.positionRatio, e);
            });

            this.element.click(function (e) {
                if (self.nearestInNode) {
                    self._connectorClicked(self.nearestInNode, 'input_0', 0, 'inputs')
                }
                var $this = $(this);
                var offset = $this.offset();
                self._click((e.pageX - offset.left) / self.positionRatio, (e.pageY - offset.top) / self.positionRatio, e);
            });


            this.objs.layers.operators.on('pointerdown mousedown touchstart', '.flowchart-operator', function (e) {
                e.stopImmediatePropagation();
            });

            this.objs.layers.operators.on('click', '.flowchart-operator', function (e) {
                if ((e.target.className != "flowchart-operator-failure operator-failed") && (e.target.className != "flowchart-operator-failure operator-ignore") && (e.target.className != "flowchart-operator-connector-arrow") && ($(e.target).closest('.flowchart-operator-connector').length == 0 || ($(e.target).closest('.flowchart-operator-connector').length == 1))) {
                    self.selectOperator($(this).data('operator_id'));
                } else if (e.target.className === "flowchart-operator-failure operator-failed") {
                    self.failureSelect($(this).data('operator_id'));
                } else if (e.target.className === "flowchart-operator-failure operator-ignore") {
                    self.ignoreSelect($(this).data('operator_id'));
                }
            });
            this.objs.layers.operators.on('contextmenu', '.flowchart-operator', function (e) {
                if ($(e.target).closest('.flowchart-operator-connector').length == 0 || ($(e.target).closest('.flowchart-operator-connector').length == 1)) {
                    self.rightClickselectOperator($(this).data('operator_id'));
                }
            });
            this.objs.layers.operators.on('click', '.flowchart-operator-connector', function () {
                var $this = $(this);
                if (self.options.canUserEditLinks) {
                    self._connectorClicked($this.closest('.flowchart-operator').data('operator_id'), $this.data('connector'), $this.data('sub_connector'), $this.closest('.flowchart-operator-connector-set').data('connector_type'));
                }
            });

            this.objs.layers.links.on('mousedown touchstart', '.flowchart-link', function (e) {
                e.stopImmediatePropagation();
            });

            this.objs.layers.links.on('mouseover', '.flowchart-link', function () {
                self._connecterMouseOver($(this).data('link_id'));
            });

            this.objs.layers.links.on('mouseout', '.flowchart-link', function () {
                self._connecterMouseOut($(this).data('link_id'));
            });

            this.objs.layers.links.on('click', '.flowchart-link', function () {
                self.selectLink($(this).data('link_id'));
            });
            this.objs.layers.links.on('contextmenu', '.flowchart-link', function () {
                // self.LinkRightSelect($(this).data('link_id'));
            });

            this.objs.layers.operators.on('mouseover', '.flowchart-operator', function (e) {
                self._operatorMouseOver($(this).data('operator_id'));
            });

            this.objs.layers.operators.on('mouseout', '.flowchart-operator', function (e) {
                self._operatorMouseOut($(this).data('operator_id'));
            });

        },

        setDBOperatorData: function (data) {
            this._clearOperatorsLayer();
            this.data.operatorTypes = {};
            if (typeof data.operatorTypes != 'undefined') {
                this.data.operatorTypes = data.operatorTypes;
            }
            this.data.operators = {};
            for (var operatorId in data.operators) {
                if (data.operators.hasOwnProperty(operatorId)) {
                    this.createOperator(operatorId, data.operators[operatorId]);
                }
            }
            this.data.links = {};
            for (var linkId in data.links) {
                if (data.links.hasOwnProperty(linkId)) {
                    this.createDBLink(linkId, data.links[linkId]);
                }
            }
            this.redrawLinksLayer();
        },

        setData: function (data) {
            this._clearOperatorsLayer();
            this.data.operatorTypes = {};
            if (typeof data.operatorTypes != 'undefined') {
                this.data.operatorTypes = data.operatorTypes;
            }

            this.data.operators = {};
            for (var operatorId in data.operators) {
                if (data.operators.hasOwnProperty(operatorId)) {
                    this.createOperator(operatorId, data.operators[operatorId]);
                }
            }
            this.data.links = {};
            for (var linkId in data.links) {
                if (data.links.hasOwnProperty(linkId)) {
                    this.createLink(linkId, data.links[linkId]);
                }
            }
            this.redrawLinksLayer();
        },

        addLink: function (linkData) {
            while (typeof this.data.links[this.linkNum] != 'undefined') {
                this.linkNum++;
            }

            this.createLink(this.linkNum, linkData);
            return this.linkNum;
        },
        createDBLink: function (linkId, linkDataOriginal) {
            var linkData = $.extend(true, {}, linkDataOriginal);
            if (!this.options.onDBLinkCreate(linkId, linkData)) {
                return;
            }
            var subConnectors = this._getSubConnectors(linkData);
            var fromSubConnector = subConnectors[0];
            var toSubConnector = subConnectors[1];
            var multipleLinksOnOutput = this.options.multipleLinksOnOutput;
            var multipleLinksOnInput = this.options.multipleLinksOnInput;
            if (!multipleLinksOnOutput || !multipleLinksOnInput) {
                for (var linkId2 in this.data.links) {
                    if (this.data.links.hasOwnProperty(linkId2)) {
                        var currentLink = this.data.links[linkId2];

                        var currentSubConnectors = this._getSubConnectors(currentLink);
                        var currentFromSubConnector = currentSubConnectors[0];
                        var currentToSubConnector = currentSubConnectors[1];

                        if (!multipleLinksOnOutput && currentLink.fromOperator == linkData.fromOperator && currentLink.fromConnector == linkData.fromConnector && currentFromSubConnector == fromSubConnector) {
                            this.deleteLink(linkId2);
                            continue;
                        }
                        if (!multipleLinksOnInput && currentLink.toOperator == linkData.toOperator && currentLink.toConnector == linkData.toConnector && currentToSubConnector == toSubConnector) {
                            this.deleteLink(linkId2);
                        }
                    }
                }
            }

            this._autoCreateSubConnector(linkData.fromOperator, linkData.fromConnector, 'outputs', fromSubConnector);
            this._autoCreateSubConnector(linkData.toOperator, linkData.toConnector, 'inputs', toSubConnector);

            this.data.links[linkId] = linkData;
            this._drawLink(linkId);

            this.options.onAfterChange('link_create');
        },
        createLink: function (linkId, linkDataOriginal) {
            var linkData = $.extend(true, {}, linkDataOriginal);
            if (!this.options.onLinkCreate(linkId, linkData)) {
                return;
            }

            var subConnectors = this._getSubConnectors(linkData);
            var fromSubConnector = subConnectors[0];
            var toSubConnector = subConnectors[1];

            var multipleLinksOnOutput = this.options.multipleLinksOnOutput;
            var multipleLinksOnInput = this.options.multipleLinksOnInput;
            if (!multipleLinksOnOutput || !multipleLinksOnInput) {
                for (var linkId2 in this.data.links) {
                    if (this.data.links.hasOwnProperty(linkId2)) {
                        var currentLink = this.data.links[linkId2];

                        var currentSubConnectors = this._getSubConnectors(currentLink);
                        var currentFromSubConnector = currentSubConnectors[0];
                        var currentToSubConnector = currentSubConnectors[1];

                        if (!multipleLinksOnOutput && currentLink.fromOperator == linkData.fromOperator && currentLink.fromConnector == linkData.fromConnector && currentFromSubConnector == fromSubConnector) {
                            this.deleteLink(linkId2);
                            continue;
                        }
                        if (!multipleLinksOnInput && currentLink.toOperator == linkData.toOperator && currentLink.toConnector == linkData.toConnector && currentToSubConnector == toSubConnector) {
                            this.deleteLink(linkId2);
                        }
                    }
                }
            }

            this._autoCreateSubConnector(linkData.fromOperator, linkData.fromConnector, 'outputs', fromSubConnector);
            this._autoCreateSubConnector(linkData.toOperator, linkData.toConnector, 'inputs', toSubConnector);

            this.data.links[linkId] = linkData;
            this._drawLink(linkId);

            this.options.onAfterChange('link_create');
        },

        _autoCreateSubConnector: function (operator, connector, connectorType, subConnector) {
            var connectorInfos = this.data.operators[operator].properties[connectorType][connector];
            if (connectorInfos && connectorInfos.multiple) {
                var fromFullElement = this.data.operators[operator].internal.els;
                var nbFromConnectors = this.data.operators[operator].internal.els.connectors[connector].length;
                for (var i = nbFromConnectors; i < subConnector + 2; i++) {
                    this._createSubConnector(connector, connectorInfos, fromFullElement);
                }
            }
        },

        redrawLinksLayer: function () {
            this._clearLinksLayer();
            for (var linkId in this.data.links) {
                if (this.data.links.hasOwnProperty(linkId)) {
                    this._drawLink(linkId);
                }
            }
        },

        _clearLinksLayer: function () {
            this.objs.layers.links.empty();
            // this.objs.layers.operators.find('.flowchart-operator-connector-small-arrow').css('border-left-color', 'transparent');
        },

        _clearOperatorsLayer: function () {
            this.objs.layers.operators.empty();
        },

        getConnectorPosition: function (operatorId, connectorId, subConnector) {
            var operatorData = this.data.operators[operatorId];
            var $connector = operatorData.internal.els.connectorArrows[connectorId][subConnector];

            var connectorOffset = $connector.offset();
            var elementOffset = this.element.offset();

            var x = (connectorOffset.left - elementOffset.left) / this.positionRatio;
            var width = parseInt($connector.css('border-top-width'));
            var y = (connectorOffset.top - elementOffset.top - 1) / this.positionRatio + parseInt($connector.css('border-left-width'));

            return { x: x, width: width, y: y };
        },

        getLinkMainColor: function (linkId) {
            var color = this.options.defaultLinkColor;
            var linkData = this.data.links[linkId];
            if (typeof linkData.color != 'undefined') {
                color = linkData.color;
            }
            return color;
        },

        setLinkMainColor: function (linkId, color) {
            this.data.links[linkId].color = color;
            this.options.onAfterChange('link_change_main_color');
        },

        _drawLink: function (linkId) {
            var linkData = this.data.links[linkId];

            if (typeof linkData.internal == 'undefined') {
                linkData.internal = {};
            }
            linkData.internal.els = {};

            var fromOperatorId = linkData.fromOperator;
            var fromConnectorId = linkData.fromConnector;
            var toOperatorId = linkData.toOperator;
            var toConnectorId = linkData.toConnector;

            var subConnectors = this._getSubConnectors(linkData);
            var fromSubConnector = subConnectors[0];
            var toSubConnector = subConnectors[1];

            var color = this.getLinkMainColor(linkId);

            var fromOperator = this.data.operators[fromOperatorId];
            var toOperator = this.data.operators[toOperatorId];

            var fromSmallConnector = fromOperator.internal.els.connectorSmallArrows[fromConnectorId][fromSubConnector];
            var toSmallConnector = toOperator.internal.els.connectorSmallArrows[toConnectorId][toSubConnector];

            linkData.internal.els.fromSmallConnector = fromSmallConnector;
            linkData.internal.els.toSmallConnector = toSmallConnector;

            var overallGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
            this.objs.layers.links[0].appendChild(overallGroup);
            linkData.internal.els.overallGroup = overallGroup;

            var mask = document.createElementNS("http://www.w3.org/2000/svg", "mask");
            var maskId = "fc_mask_" + this.globalId + "_" + this.maskNum;
            this.maskNum++;
            mask.setAttribute("id", maskId);

            overallGroup.appendChild(mask);

            var shape = document.createElementNS("http://www.w3.org/2000/svg", "rect");
            shape.setAttribute("x", "0");
            shape.setAttribute("y", "0");
            shape.setAttribute("width", "100%");
            shape.setAttribute("height", "100%");
            shape.setAttribute("stroke", "none");
            shape.setAttribute("fill", "white");
            mask.appendChild(shape);

            var shape_polygon = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
            shape_polygon.setAttribute("stroke", "none");
            shape_polygon.setAttribute("fill", "black");
            mask.appendChild(shape_polygon);
            linkData.internal.els.mask = shape_polygon;

            var group = document.createElementNS("http://www.w3.org/2000/svg", "g");
            var fromOprator = this.data.operators[linkData.fromOperator]
            var toOprator = this.data.operators[linkData.toOperator]

            var drawLine = ((fromOprator && fromOprator?.type?.action === 'start') ||
                (fromOprator && toOprator && fromOprator?.type?.type === "Event" && toOprator?.type?.action === 'start')) ? true : false;
            if (drawLine) {
                group.setAttribute('class', 'flowchart-link flowchart-link-flow');
            } else {
                group.setAttribute('class', 'flowchart-link');
            }
            group.setAttribute('data-link_id', linkId);
            overallGroup.appendChild(group);

            var shape_path = document.createElementNS("http://www.w3.org/2000/svg", "path");
            shape_path.setAttribute("stroke-width", this.options.linkWidth.toString());
            shape_path.setAttribute("fill", "none");
            group.appendChild(shape_path);
            linkData.internal.els.path = shape_path;

            var shape_rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
            shape_rect.setAttribute("stroke", "none");
            shape_rect.setAttribute("mask", "url(#" + maskId + ")");
            group.appendChild(shape_rect);
            linkData.internal.els.rect = shape_rect;

            this._refreshLinkPositions(linkId);
            this.uncolorizeLink(linkId);
        },

        _getSubConnectors: function (linkData) {
            var fromSubConnector = 0;
            if (typeof linkData.fromSubConnector != 'undefined') {
                fromSubConnector = linkData.fromSubConnector;
            }

            var toSubConnector = 0;
            if (typeof linkData.toSubConnector != 'undefined') {
                toSubConnector = linkData.toSubConnector;
            }

            return [fromSubConnector, toSubConnector];
        },

        _refreshLinkPositions: function (linkId) {
            var linkData = this.data.links[linkId];

            var subConnectors = this._getSubConnectors(linkData);
            var fromSubConnector = subConnectors[0];
            var toSubConnector = subConnectors[1];

            var fromPosition = this.getConnectorPosition(linkData.fromOperator, linkData.fromConnector, fromSubConnector);
            var toPosition = this.getConnectorPosition(linkData.toOperator, linkData.toConnector, toSubConnector);

            var fromX = fromPosition.x;
            var offsetFromX = fromPosition.width;
            var fromY = fromPosition.y;

            var toX = toPosition.x;
            var toY = toPosition.y;

            fromY += this.options.linkVerticalDecal;
            toY += this.options.linkVerticalDecal;

            var distanceFromArrow = this.options.distanceFromArrow;

            linkData.internal.els.mask.setAttribute("points", fromX + ',' + (fromY - offsetFromX - distanceFromArrow) + ' ' + (fromX + offsetFromX + distanceFromArrow) + ',' + fromY + ' ' + fromX + ',' + (fromY + offsetFromX + distanceFromArrow));

            var bezierFromX = (fromX + offsetFromX + distanceFromArrow);
            var bezierToX = toX + 1;
            var bezierIntensity = Math.min(100, Math.max(Math.abs(bezierFromX - bezierToX) / 2, Math.abs(fromY - toY)));

            linkData.internal.els.path.setAttribute("d", 'M' + (bezierFromX - 5) + ',' + (fromY + .8) + ' C' + (fromX + offsetFromX + distanceFromArrow + bezierIntensity) + ',' + (fromY + .8) + ' ' + (toX - bezierIntensity) + ',' + toY + ' ' + bezierToX + ',' + toY);
            linkData.internal.els.rect.setAttribute("x", fromX);
            linkData.internal.els.rect.setAttribute("y", fromY - .8);
            linkData.internal.els.rect.setAttribute("width", offsetFromX + distanceFromArrow + 1);
            linkData.internal.els.rect.setAttribute("height", this.options.linkWidth);

        },

        getOperatorCompleteData: function (operatorData) {
            if (typeof operatorData.internal == 'undefined') {
                operatorData.internal = {};
            }
            this._refreshInternalProperties(operatorData);
            var infos = $.extend(true, {}, operatorData.internal.properties);

            for (var connectorId_i in infos.inputs) {
                if (infos.inputs.hasOwnProperty(connectorId_i)) {
                    if (infos.inputs[connectorId_i] == null) {
                        delete infos.inputs[connectorId_i];
                    }
                }
            }

            for (var connectorId_o in infos.outputs) {
                if (infos.outputs.hasOwnProperty(connectorId_o)) {
                    if (infos.outputs[connectorId_o] == null) {
                        delete infos.outputs[connectorId_o];
                    }
                }
            }

            if (typeof infos.class == 'undefined') {
                infos.class = this.options.defaultOperatorClass;
            }
            return infos;
        },

        _getOperatorFullElement: function (operatorData) {
            var infos = this.getOperatorCompleteData(operatorData);
            var $operator = $('<div class="flowchart-operator"></div>');
            if (operatorData.type.eventType !== 'dbsync' && operatorData.type.action === 'start') {
                $operator = $('<div class="flowchart-operator flowchart-action-start"></div>');
            }
            if (operatorData.type.eventType !== 'dbsync' && operatorData.type.action === 'stop') {
                $operator = $('<div class="flowchart-operator flowchart-action-stop"></div>');
            }
            if (operatorData.type.eventType === 'dbsync') {
                $operator = $('<div class="flowchart-operator dotted-border-none"></div>');
            }
            if (operatorData.type.eventType === 'dbsync' && operatorData.type.action === 'start') {
                $operator = $('<div class="flowchart-operator dotted-border-start"></div>');
            }
            if (operatorData.type.eventType === 'dbsync' && operatorData.type.action === 'stop') {
                $operator = $('<div class="flowchart-operator dotted-border-stop"></div>');
            }
            $operator.addClass(infos.class);
            if (operatorData.type.alertAction === 'failed') {
                var $operator_failure = $('<div class="flowchart-operator-failure operator-failed">!<span class="tooltiptext">Go to failure analysis...</span></div>');
            }
            if ($operator_failure) {
                $operator_failure.appendTo($operator);
                $operator_failure.hover(
                    function () {
                        $(this).find('.tooltiptext').css('visibility', 'visible');
                    },
                    function () {
                        $(this).find('.tooltiptext').css('visibility', 'hidden');
                    }
                );
            }
            var $operator_title = $('<div class="flowchart-operator-title flowchart-dragging"></div>');
            if (operatorData.type.saveDBSyncData) {
                $operator_marker = $('<span class="flowchart-operator-dbsave ya-gray-bulb"></span>');
                $operator_marker.appendTo($operator_title);
            }
            if (operatorData.type.invocationMethodType) {
                switch (operatorData.type.invocationMethodType) {
                    case 'realtime': $operator_marker = $('<span class="flowchart-operator-realtime ya-purple-bulb"></span>');
                        $operator_marker.appendTo($operator_title);
                        break;
                    case 'batch': $operator_marker = $('<span class="flowchart-operator-batch ya-blue-bulb"></span>');
                        $operator_marker.appendTo($operator_title);
                        break;
                    case 'scheduled': $operator_marker = $('<span class="flowchart-operator-batch ya-blue-bulb"></span>');
                        $operator_marker.appendTo($operator_title);
                        break;
                }
            }
            $operator_title.append('<span style="width: 75px" mattooltip1=' + infos.title + '>' + infos.title + '</span>');
            $operator_title.appendTo($operator);

            var $operator_inputs_outputs = $('<div class="flowchart-operator-inputs-outputs flowchart-dragging"></div>');

            $operator_inputs_outputs.appendTo($operator);

            var $operator_inputs = $('<div class="flowchart-operator-inputs"></div>');
            $operator_inputs.appendTo($operator_inputs_outputs);

            var $operator_outputs = $('<div class="flowchart-operator-outputs"></div>');
            $operator_outputs.appendTo($operator_inputs_outputs);

            var self = this;

            var connectorArrows = {};
            var connectorSmallArrows = {};
            var connectorSets = {};
            var connectors = {};

            var fullElement = {
                operator: $operator,
                title: $operator_title,
                connectorSets: connectorSets,
                connectors: connectors,
                connectorArrows: connectorArrows,
                connectorSmallArrows: connectorSmallArrows
            };

            function addConnector(connectorKey, connectorInfos, $operator_container, connectorType) {
                var $operator_connector_set = $('<div class="flowchart-operator-connector-set"></div>');
                $operator_connector_set.data('connector_type', connectorType);
                $operator_connector_set.appendTo($operator_container);

                connectorArrows[connectorKey] = [];
                connectorSmallArrows[connectorKey] = [];
                connectors[connectorKey] = [];
                connectorSets[connectorKey] = $operator_connector_set;

                self._createSubConnector(connectorKey, connectorInfos, fullElement);
            }

            for (var key_i in infos.inputs) {
                if (infos.inputs.hasOwnProperty(key_i)) {
                    addConnector(key_i, infos.inputs[key_i], $operator_inputs, 'inputs');
                }
            }

            for (var key_o in infos.outputs) {
                if (infos.outputs.hasOwnProperty(key_o)) {
                    addConnector(key_o, infos.outputs[key_o], $operator_outputs, 'outputs');
                }
            }

            return fullElement;
        },

        _createSubConnector: function (connectorKey, connectorInfos, fullElement) {
            var $operator_connector_set = fullElement.connectorSets[connectorKey];

            var subConnector = fullElement.connectors[connectorKey].length;

            var $operator_connector = $('<div class="flowchart-operator-connector"></div>');
            $operator_connector.appendTo($operator_connector_set);
            $operator_connector.data('connector', connectorKey);
            $operator_connector.data('sub_connector', subConnector);

            var $operator_connector_label = $('<div class="flowchart-operator-connector-label"></div>');
            $operator_connector_label.text(connectorInfos.label.replace('(:i)', subConnector + 1));
            $operator_connector_label.appendTo($operator_connector);

            var $operator_connector_arrow = $('<div class="flowchart-operator-connector-arrow"></div>');

            $operator_connector_arrow.appendTo($operator_connector);

            var $operator_connector_small_arrow = $('<div class="flowchart-operator-connector-small-arrow"></div>');
            $operator_connector_small_arrow.appendTo($operator_connector);

            fullElement.connectors[connectorKey].push($operator_connector);
            fullElement.connectorArrows[connectorKey].push($operator_connector_arrow);
            fullElement.connectorSmallArrows[connectorKey].push($operator_connector_small_arrow);
        },

        getOperatorElement: function (operatorData) {
            var fullElement = this._getOperatorFullElement(operatorData);
            return fullElement.operator;
        },

        addOperator: function (operatorData) {
            while (typeof this.data.operators[this.operatorNum] != 'undefined') {
                this.operatorNum++;
            }

            this.createOperator(this.operatorNum, operatorData);
            return this.operatorNum;
        },

        createOperator: function (operatorId, operatorData) {
            this.objs.layers.autoLinkLeft.hide();
            this.objs.layers.autoLinkRight.hide();
            operatorData.internal = {};
            this._refreshInternalProperties(operatorData);

            var fullElement = this._getOperatorFullElement(operatorData);
            if (!this.options.onOperatorCreate(operatorId, operatorData, fullElement)) {
                return false;
            }

            var grid = this.options.grid;

            if (grid) {
                operatorData.top = Math.round(operatorData.top / grid) * grid;
                operatorData.left = Math.round(operatorData.left / grid) * grid;
            }

            fullElement.operator.appendTo(this.objs.layers.operators);
            fullElement.operator.css({ top: operatorData.top, left: operatorData.left });
            fullElement.operator.data('operator_id', operatorId);

            this.data.operators[operatorId] = operatorData;
            this.data.operators[operatorId].internal.els = fullElement;

            if (operatorId == this.selectedOperatorId) {
                this._addSelectedClass(operatorId);
            }

            var self = this;

            function operatorChangedPosition(operator_id, pos) {
                operatorData.top = pos.top;
                operatorData.left = pos.left;

                for (var linkId in self.data.links) {
                    if (self.data.links.hasOwnProperty(linkId)) {
                        var linkData = self.data.links[linkId];
                        if (linkData.fromOperator == operator_id || linkData.toOperator == operator_id) {
                            self._refreshLinkPositions(linkId);
                        }
                    }
                }
            }

            // Small fix has been added in order to manage eventual zoom
            // http://stackoverflow.com/questions/2930092/jquery-draggable-with-zoom-problem
            if (this.options.canUserMoveOperators) {
                var pointerX;
                var pointerY;
                fullElement.operator.draggable({
                    containment: operatorData.internal.properties.uncontained ? false : this.element,
                    handle: '.flowchart-dragging',
                    start: function (e, ui) {
                        if (self.lastOutputConnectorClicked != null) {
                            e.preventDefault();
                            return;
                        }
                        var elementOffset = self.element.offset();
                        pointerX = (e.pageX - elementOffset.left) / self.positionRatio - parseInt($(e.target).css('left'));
                        pointerY = (e.pageY - elementOffset.top) / self.positionRatio - parseInt($(e.target).css('top'));
                    },
                    drag: function (e, ui) {
                        if (self.options.grid) {
                            var grid = self.options.grid;
                            var elementOffset = self.element.offset();
                            ui.position.left = Math.round(((e.pageX - elementOffset.left) / self.positionRatio - pointerX) / grid) * grid;
                            ui.position.top = Math.round(((e.pageY - elementOffset.top) / self.positionRatio - pointerY) / grid) * grid;

                            if (!operatorData.internal.properties.uncontained) {
                                var $this = $(this);
                                ui.position.left = Math.min(Math.max(ui.position.left, 0), self.element.width() - $this.outerWidth());
                                ui.position.top = Math.min(Math.max(ui.position.top, 0), self.element.height() - $this.outerHeight());
                            }

                            ui.offset.left = Math.round(ui.position.left + elementOffset.left);
                            ui.offset.top = Math.round(ui.position.top + elementOffset.top);
                            fullElement.operator.css({ left: ui.position.left, top: ui.position.top });
                        }
                        operatorChangedPosition($(this).data('operator_id'), ui.position);
                    },
                    stop: function (e, ui) {
                        self._unsetTemporaryLink();
                        var operatorId = $(this).data('operator_id');
                        operatorChangedPosition(operatorId, ui.position);
                        fullElement.operator.css({
                            height: 'auto'
                        });

                        self.options.onOperatorMoved(operatorId, ui.position);
                        self.options.onAfterChange('operator_moved');
                    }
                });
            }

            this.options.onAfterChange('operator_create');
        },

        _connectorClicked: function (operator, connector, subConnector, connectorCategory) {
            if (connectorCategory == 'outputs') {
                this.lastOutputConnectorClicked = {
                    operator: operator,
                    connector: connector,
                    subConnector: subConnector
                };
                this.objs.layers.temporaryLink.show();
                var position = this.getConnectorPosition(operator, connector, subConnector);
                var x = position.x + position.width;
                var y = position.y;
                this.objs.temporaryLink.setAttribute('x1', x.toString());
                this.objs.temporaryLink.setAttribute('y1', y.toString());
                this._mousemove(x, y);
            }
            if (connectorCategory == 'inputs' && this.lastOutputConnectorClicked != null) {
                var linkData = {
                    fromOperator: this.lastOutputConnectorClicked.operator,
                    fromConnector: this.lastOutputConnectorClicked.connector,
                    fromSubConnector: this.lastOutputConnectorClicked.subConnector,
                    toOperator: operator,
                    toConnector: connector,
                    toSubConnector: subConnector
                };
                this.addLink(linkData);
                this._unsetTemporaryLink();
                this.inputNodeStyle(operator, 'remove');
                this.nearestInNode = null;
            }
        },

        getClickedOutputConnector: function () {
            return this.lastOutputConnectorClicked
        },

        _unsetTemporaryLink: function () {
            this.lastOutputConnectorClicked = null;
            this.objs.layers.temporaryLink.hide();
            this.objs.layers.autoLinkLeft.hide();
            this.objs.layers.autoLinkRight.hide();
        },

        _mousemove: function (x, y, e) {
            if (this.lastOutputConnectorClicked != null) {
                this._getNearestOutNode(x, y);
                this.objs.temporaryLink.setAttribute('x2', x);
                this.objs.temporaryLink.setAttribute('y2', y);
            }
        },

        _getNearestOutNode: function (x, y) {
            const flowchart = this.data.operators
            let nearestOperator = null;
            let minDistance = Number.MAX_SAFE_INTEGER;
            for (const key in flowchart) {
                if (flowchart.hasOwnProperty(key) && flowchart[key].properties.inputs) {
                    const operator = flowchart[key];
                    const operatorTop = operator.top;
                    const operatorLeft = operator.left;
                    const distance = Math.sqrt(Math.pow(y - operatorTop, 2) + Math.pow(x - operatorLeft, 2));
                    if (distance < minDistance) {
                        minDistance = distance;
                        nearestOperator = operator;
                    }
                }
            }
            if (nearestOperator && nearestOperator.type.UiId !== this.lastOutputConnectorClicked.operator) {
                const position = this.getConnectorPosition(nearestOperator.type.UiId, 'input_0', 0);
                const positionTop = position.y - 40
                const positionBottom = position.y + 40
                const positionLeft = position.x - 40
                const positionRight = position.x
                if (y >= positionTop && y <= positionBottom && x >= positionLeft && x <= positionRight) {
                    this.inputNodeStyle(nearestOperator.type.UiId, 'add');
                    this.nearestInNode = nearestOperator.type.UiId;
                    const compoent = { right: nearestOperator };
                    const positions = { top: y, left: x - 60 }
                    this.createAutoLinkConnection(compoent, positions);
                } else {
                    this.inputNodeStyle(nearestOperator.type.UiId, 'remove');
                    this.objs.layers.autoLinkRight.hide();
                    this.nearestInNode = null;
                }
            }
        },

        inputNodeStyle: function (id, type) {
            const element = this.objs.layers.operators.find(`.${id} .flowchart-operator-inputs .flowchart-operator-connector-arrow`)
            if (element) {
                element[0].classList[type]('connector-arrow-hovered');
            }
        },

        _click: function (x, y, e) {
            var $target = $(e.target);
            if ($target.closest('.flowchart-operator-connector').length == 0) {
                this._unsetTemporaryLink();
            }

            if ($target.closest('.flowchart-operator').length == 0) {
                this.unselectOperator();
            }

            if ($target.closest('.flowchart-link').length == 0) {
                this.unselectLink();
            }
        },

        _removeSelectedClassOperators: function () {
            this.objs.layers.operators.find('.flowchart-operator').removeClass('selected');
        },

        unselectOperator: function () {
            if (this.selectedOperatorId != null) {
                if (!this.options.onOperatorUnselect()) {
                    return;
                }
                this._removeSelectedClassOperators();
                this.selectedOperatorId = null;
            }
        },

        _addSelectedClass: function (operatorId) {
            this.data.operators[operatorId].internal.els.operator.addClass('selected');
        },

        selectOperator: function (operatorId) {
            if (!this.options.onOperatorSelect(operatorId)) {
                return;
            }
            this.unselectLink(operatorId);
            this._removeSelectedClassOperators();
            this._addSelectedClass(operatorId);
            this.selectedOperatorId = operatorId;
        },

        failureSelect: function (operatorId) {
            if (!this.options.onFailureSelect(operatorId)) {
                return;
            }
            this.selectedFailure = operatorId;
        },

        ignoreSelect: function (operatorId) {
            if (!this.options.onIgnoreSelect(operatorId)) {
                return;
            }
            this.selectedIgnore = operatorId;
        },

        rightClickselectOperator: function (operatorId) {
            // if (!this.options.onOperatorRightSelect(operatorId)) {
            //     return;
            // }
            this.isSelectedIsEvent(operatorId);
            this.unselectLink();
            this._removeSelectedClassOperators();
            this._addSelectedClass(operatorId);
            this.selectedOperatorId = operatorId;
        },

        addClassOperator: function (operatorId, className) {
            this.data.operators[operatorId].internal.els.operator.addClass(className);
        },

        removeClassOperator: function (operatorId, className) {
            this.data.operators[operatorId].internal.els.operator.removeClass(className);
        },

        removeClassOperators: function (className) {
            this.objs.layers.operators.find('.flowchart-operator').removeClass(className);
        },

        _addHoverClassOperator: function (operatorId) {
            this.data.operators[operatorId].internal.els.operator.addClass('hover');
        },

        _removeHoverClassOperators: function () {
            this.objs.layers.operators.find('.flowchart-operator').removeClass('hover');
        },

        _operatorMouseOver: function (operatorId) {
            if (!this.options.onOperatorMouseOver(operatorId)) {
                return;
            }
            this._addHoverClassOperator(operatorId);
        },

        _operatorMouseOut: function (operatorId) {
            if (!this.options.onOperatorMouseOut(operatorId)) {
                return;
            }
            this._removeHoverClassOperators();
        },

        getSelectedOperatorId: function () {
            return this.selectedOperatorId;
        },

        getSelectedLinkId: function () {
            return this.selectedLinkId;
        },

        // Found here : http://stackoverflow.com/questions/5560248/programmatically-lighten-or-darken-a-hex-color-or-rgb-and-blend-colors
        _shadeColor: function (color, percent) {
            var f = parseInt(color.slice(1), 16), t = percent < 0 ? 0 : 255, p = percent < 0 ? percent * -1 : percent, R = f >> 16, G = f >> 8 & 0x00FF, B = f & 0x0000FF;
            return "#" + (0x1000000 + (Math.round((t - R) * p) + R) * 0x10000 + (Math.round((t - G) * p) + G) * 0x100 + (Math.round((t - B) * p) + B)).toString(16).slice(1);
        },

        colorizeLink: function (linkId, color) {
            var linkData = this.data.links[linkId];
            linkData.internal.els.path.setAttribute('stroke', color);
            linkData.internal.els.rect.setAttribute('fill', color);
            linkData.internal.els.fromSmallConnector.css('border-left-color', color);
            linkData.internal.els.toSmallConnector.css('border-left-color', color);
        },

        uncolorizeLink: function (linkId) {
            this.colorizeLink(linkId, this.getLinkMainColor(linkId));
        },

        _connecterMouseOver: function (linkId) {
            if (this.selectedLinkId != linkId) {
                this.colorizeLink(linkId, this._shadeColor(this.getLinkMainColor(linkId), -0.4));
            }
        },

        _connecterMouseOut: function (linkId) {
            if (this.selectedLinkId != linkId) {
                this.uncolorizeLink(linkId);
            }
        },

        unselectLink: function () {
            if (this.selectedLinkId != null) {
                if (!this.options.onLinkUnselect()) {
                    return;
                }
                this.uncolorizeLink(this.selectedLinkId, this.options.defaultSelectedLinkColor);
                this.selectedLinkId = null;
            }
        },

        selectLink: function (linkId) {
            this.unselectLink();
            if (!this.options.onLinkSelect(linkId)) {
                return;
            }
            this.unselectOperator();
            this.selectedLinkId = linkId;
            // this.colorizeLink(linkId, this.options.defaultSelectedLinkColor);
            this.colorizeLink(linkId, 'rgb(253, 0, 0)');
        },
        deleteOperator: function (operatorId) {
            this._deleteOperator(operatorId, false);
        },
        isSelectedIsEvent: function (operatorId) {
            this.options.isSelectedIsComponent(operatorId);
        },
        _deleteOperator: function (operatorId, replace) {
            if (!this.options.onOperatorDelete(operatorId, replace)) {
                return false;
            }
            if (!replace) {
                for (var linkId in this.data.links) {
                    if (this.data.links.hasOwnProperty(linkId)) {
                        var currentLink = this.data.links[linkId];
                        if (currentLink.fromOperator == operatorId || currentLink.toOperator == operatorId) {
                            this._deleteLink(linkId, true);
                        }
                    }
                }
            }
            if (!replace && operatorId == this.selectedOperatorId) {
                this.unselectOperator();
            }
            this.data.operators[operatorId].internal.els.operator.remove();
            delete this.data.operators[operatorId];

            this.options.onAfterChange('operator_delete');
        },

        deleteLink: function (linkId) {
            this._deleteLink(linkId, false);
        },

        _deleteLink: function (linkId, forced) {
            if (this.selectedLinkId == linkId) {
                this.unselectLink();
            }
            if (!this.options.onLinkDelete(linkId, forced)) {
                if (!forced) {
                    return;
                }
            }
            this.colorizeLink(linkId, 'transparent');
            var linkData = this.data.links[linkId];
            var fromOperator = linkData.fromOperator;
            var fromConnector = linkData.fromConnector;
            var toOperator = linkData.toOperator;
            var toConnector = linkData.toConnector;
            linkData.internal.els.overallGroup.remove();
            delete this.data.links[linkId];

            this._cleanMultipleConnectors(fromOperator, fromConnector, 'from');
            this._cleanMultipleConnectors(toOperator, toConnector, 'to');

            this.options.onAfterChange('link_delete');
        },

        _cleanMultipleConnectors: function (operator, connector, linkFromTo) {
            if (!this.data.operators[operator].properties[linkFromTo == 'from' ? 'outputs' : 'inputs'][connector].multiple) {
                return;
            }

            var maxI = -1;
            var fromToOperator = linkFromTo + 'Operator';
            var fromToConnector = linkFromTo + 'Connector';
            var fromToSubConnector = linkFromTo + 'SubConnector';
            var els = this.data.operators[operator].internal.els;
            var subConnectors = els.connectors[connector];
            var nbSubConnectors = subConnectors.length;

            for (var linkId in this.data.links) {
                if (this.data.links.hasOwnProperty(linkId)) {
                    var linkData = this.data.links[linkId];
                    if (linkData[fromToOperator] == operator && linkData[fromToConnector] == connector) {
                        if (maxI < linkData[fromToSubConnector]) {
                            maxI = linkData[fromToSubConnector];
                        }
                    }
                }
            }

            var nbToDelete = Math.min(nbSubConnectors - maxI - 2, nbSubConnectors - 1);
            for (var i = 0; i < nbToDelete; i++) {
                subConnectors[subConnectors.length - 1].remove();
                subConnectors.pop();
                els.connectorArrows[connector].pop();
                els.connectorSmallArrows[connector].pop();
            }
        },

        renameSelected: function (name) {
            var spans = $.parseHTML(this.data.operators[this.selectedOperatorId].internal.els.title[0].innerHTML);
            if (spans.length === 1) {
                spans[0].innerHTML = name;
                spans[0].title = name;
                this.data.operators[this.selectedOperatorId].internal.els.title[0].innerHTML = spans[0].outerHTML;
            } else {
                spans[1].innerHTML = name;
                spans[1].title = name;
                $(spans[1]).insertAfter(spans[0]);
                this.data.operators[this.selectedOperatorId].internal.els.title[0].innerHTML = spans[0].outerHTML + spans[1].outerHTML;
            }
            this.data.operators[this.selectedOperatorId].properties.title = name;
            this.data.operators[this.selectedOperatorId].type.name = name;
        },
        renameSelectedEvent: function (event) {
            for (let key in this.data.operators) {
                if (this.data.operators[key].type.eventName == event.eventName) {
                    this.data.operators[key]['properties'].title = event.displayName;
                    this.data.operators[key]['type'].displayName = event.displayName;
                    this.data.operators[key]['type'].isFailover = event.isFailover;
                    this.data.operators[key]['type'].maxOutput = event.maxOutput;
                    this.data.operators[key].internal.els.title[0].innerHTML = event.displayName;
                    return key;
                }
            }
        },
        deleteSelected: function () {
            if (this.selectedLinkId != null) {
                this.deleteLink(this.selectedLinkId);
            }
            if (this.selectedOperatorId != null) {
                this.deleteOperator(this.selectedOperatorId);
            }
        },
        copySelected: function () {
            if (this.selectedOperatorId != null) {
                var newCopy = $.extend(true, {}, this.data.operators[this.selectedOperatorId]);
                if (this.data.operators[this.selectedOperatorId].type.hasOwnProperty('componentInstanceId')) {
                    delete newCopy.type.componentInstanceId;
                    newCopy.type.action = 'stop';
                }
                delete newCopy.internal.els.operator;
                localStorage.setItem('copiedCompDataOperator', JSON.stringify(newCopy));
                this.options.copyComponent(this.selectedOperatorId);
            }
        },
        addInNode: function () {
            const data = { ...this.data }
            if (this.selectedOperatorId != null) {
                const opData = data.operators[this.selectedOperatorId];
                const inCount = opData?.type?.taskUIMetaData?.connector?.endpoint?.in;
                if (inCount > 0 || inCount === 'n') {
                    const propInput = opData.properties.inputs
                    if (propInput) {
                        const inputkeys = Object.keys(propInput);
                        if (inCount > inputkeys.length || inCount === 'n') {
                            if (inputkeys.length > 0 && !propInput['input_' + inputkeys.length]) {
                                propInput['input_' + inputkeys.length] = { label: 'I_' + (inputkeys.length + 1) }
                            } else if (propInput['input_' + inputkeys.length]) {
                                const outputs = inputkeys.map(item => item = Number(item.split('input_')[1]))
                                for (var i = 0; i <= inputkeys.length; i++) {
                                    if (outputs.indexOf(i) == -1) {
                                        propInput['input_' + i] = { label: 'I_' + (i + 1) }
                                        break;
                                    }
                                }
                            }
                            else {
                                propInput['input_0'] = { label: 'I_1' }
                            }
                        }
                    }
                }
                this.setData(data)
            }
        },

        addOutNode: function () {
            const data = { ...this.data }
            if (this.selectedOperatorId != null) {
                const opData = data.operators[this.selectedOperatorId];
                const outCount = opData?.type?.taskUIMetaData?.connector?.endpoint?.out;
                if (outCount > 0 || outCount === 'n') {
                    const propOutput = opData.properties.outputs
                    if (propOutput) {
                        const outputkeys = Object.keys(propOutput);
                        if (outCount > outputkeys.length || outCount === 'n') {
                            if (outputkeys.length > 0 && !propOutput['output_' + outputkeys.length]) {
                                propOutput['output_' + outputkeys.length] = { label: 'O_' + (outputkeys.length + 1) }
                            } else if (propOutput['output_' + outputkeys.length]) {
                                const outputs = outputkeys.map(item => item = Number(item.split('output_')[1]))
                                for (var i = 0; i <= outputkeys.length; i++) {
                                    if (outputs.indexOf(i) == -1) {
                                        propOutput['output_' + i] = { label: 'O_' + (i + 1) }
                                        break;
                                    }
                                }
                            }
                            else {
                                propOutput['output_0'] = { label: 'O_1' }
                            }
                        }
                    }
                }
                this.setData(data)
            }
        },
        removeInNode: function (connectors) {
            const data = { ...this.data }
            if (this.selectedOperatorId != null) {
                const opData = data.operators[this.selectedOperatorId];
                const propOutput = opData.properties.inputs
                for (const [i, [k, v]] of Object.entries(Object.entries(propOutput))) {
                    if (connectors && connectors.length > 0) {
                        const idx = connectors.findIndex(c => c === k);
                        if (idx === -1) {
                            delete propOutput[k];
                        }
                    } else if (i > 0) {
                        delete propOutput[k];
                    }
                }
                this.setData(data)
            }
        },
        removeOutNode: function (connectors) {
            const data = { ...this.data }
            if (this.selectedOperatorId != null) {
                const opData = data.operators[this.selectedOperatorId];
                const propOutput = opData.properties.outputs
                for (const [i, [k, v]] of Object.entries(Object.entries(propOutput))) {
                    if (connectors && connectors.length > 0) {
                        const idx = connectors.findIndex(c => c === k);
                        if (idx === -1) {
                            delete propOutput[k];
                        }
                    } else if (i > 0) {
                        delete propOutput[k];
                    }
                }
                this.setData(data)
            }
        },
        setPositionRatio: function (positionRatio) {
            this.positionRatio = positionRatio;
        },

        getPositionRatio: function () {
            return this.positionRatio;
        },

        getData: function () {
            var keys = ['operators', 'links'];
            var data = {};
            data.operators = $.extend(true, {}, this.data.operators);
            data.links = $.extend(true, {}, this.data.links);
            for (var keyI in keys) {
                if (keys.hasOwnProperty(keyI)) {
                    var key = keys[keyI];
                    for (var objId in data[key]) {
                        if (data[key].hasOwnProperty(objId)) {
                            delete data[key][objId].internal;
                        }
                    }
                }
            }
            data.operatorTypes = this.data.operatorTypes;
            return data;
        },

        getOutAndInLinkData: function (operatorId) {
            const links = Object.keys(this.data.links);
            const data = { out: [], in: [] }
            for (const item of links) {
                if (this.data.links[item].fromOperator === operatorId) {
                    data.out.push(this.data.links[item])
                }
                else if (this.data.links[item].toOperator === operatorId) {
                    data.in.push(this.data.links[item])
                }
            }
            return data;
        },

        setOperatorTitle: function (operatorId, title) {
            this.data.operators[operatorId].internal.els.title.html(title);
            if (typeof this.data.operators[operatorId].properties == 'undefined') {
                this.data.operators[operatorId].properties = {};
            }
            this.data.operators[operatorId].properties.title = title;
            this._refreshInternalProperties(this.data.operators[operatorId]);
            this.options.onAfterChange('operator_title_change');
        },

        getOperatorTitle: function (operatorId) {
            // return this.data.operators[operatorId].internal.properties.title;
            return this.data.operators[operatorId].properties.title;
        },

        setOperatorData: function (operatorId, operatorData) {
            var infos = this.getOperatorCompleteData(operatorData);
            for (var linkId in this.data.links) {
                if (this.data.links.hasOwnProperty(linkId)) {
                    var linkData = this.data.links[linkId];
                    if ((linkData.fromOperator == operatorId && typeof infos.outputs[linkData.fromConnector] == 'undefined') ||
                        (linkData.toOperator == operatorId && typeof infos.inputs[linkData.toConnector] == 'undefined')) {
                        this._deleteLink(linkId, true);
                    }
                }
            }
            this._deleteOperator(operatorId, true);
            this.createOperator(operatorId, operatorData);
            this.redrawLinksLayer();
            this.options.onAfterChange('operator_data_change');
        },

        doesOperatorExists: function (operatorId) {
            return typeof this.data.operators[operatorId] != 'undefined';
        },

        getOperatorData: function (operatorId) {
            var data = $.extend(true, {}, this.data.operators[operatorId]);
            delete data.internal;
            return data;
        },

        getOperatorFullProperties: function (operatorData) {
            if (typeof operatorData.type != 'undefined') {
                var typeProperties = this.data.operatorTypes[operatorData.type];
                var operatorProperties = {};
                if (typeof operatorData.properties != 'undefined') {
                    operatorProperties = operatorData.properties;
                }
                return $.extend({}, typeProperties, operatorProperties);
            } else {
                return operatorData.properties;
            }
        },

        _refreshInternalProperties: function (operatorData) {
            operatorData.internal.properties = this.getOperatorFullProperties(operatorData);
        }
    });
});
