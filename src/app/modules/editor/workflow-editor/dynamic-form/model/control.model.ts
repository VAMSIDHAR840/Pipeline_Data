export class ControlModel<T> {
    value: T;
    key: string;
    label: string;
    tooltip: string;
    options: any;
    type: string;
    required: boolean;
    isPython: boolean;
    isStreamer: boolean;
    hidden: boolean;
    mask: object;
    disabled: boolean;
    isConnectionValidate: boolean;
    order: number;
    cssClass: string;
    controlType: string;
    isDynamic: boolean;
    dynamicOption: any;
    isIterable: boolean;
    isNestedIterable: boolean;
    isFixedIterable: boolean;
    isMultipleEnabled: boolean;
    properties: Array<T>;
    isMulti: boolean;
    isLinkDelete: boolean;
    isAdvanced: boolean;
    addButton: any;
    isContainsNestedControl: boolean;
    events: any;
    readonly: boolean;
    isLoadComponent: boolean;
    accept: string;
    autoOptions: Array<T>;

    constructor(options: {
        value?: T,
        key?: string,
        tooltip?: string,
        label?: string,
        options?: string,
        type?: string,
        required?: boolean,
        isPython?: boolean,
        isStreamer?: boolean,
        hidden?: boolean,
        mask?: object,
        disabled?: boolean,
        isConnectionValidate?: boolean,
        order?: number,
        cssClass?: string,
        controlType?: string
        isDynamic?: boolean,
        dynamicOption?: any,
        isIterable?: boolean,
        isNestedIterable?: boolean,
        isFixedIterable?: boolean,
        isMultipleEnabled?: boolean,
        properties?: Array<T>,
        autoOptions?: Array<T>,
        isMulti?: boolean,
        isLinkDelete?: boolean,
        isAdvanced?: boolean,
        addButton?: any
        isContainsNestedControl?: boolean;
        events?: any
        isLoadComponent?: boolean;
        readOnly?: boolean;
        accept?: string;
    } = {}) {
        this.value = options.value;
        this.key = options.key || '';
        this.label = options.label || '';
        this.tooltip = options.tooltip;
        this.options = options.options || '';
        this.type = options.type || '';
        this.required = !!options.required;
        this.isPython = !!options.isPython;
        this.isStreamer = !!options.isStreamer;
        this.hidden = !!options.hidden;
        this.mask = options.mask || {};
        this.disabled = !!options.disabled;
        this.isConnectionValidate = !!options.isConnectionValidate;
        this.order = options.order === undefined ? 1 : options.order;
        this.cssClass = options.cssClass;
        this.controlType = options.controlType || '';
        this.isDynamic = options.isDynamic || false;
        this.isMultipleEnabled = options.isMultipleEnabled || false;
        this.dynamicOption = options.dynamicOption || {};
        this.isIterable = options.isIterable;
        this.isNestedIterable = options.isNestedIterable;
        this.isFixedIterable = options.isFixedIterable;
        this.properties = options.properties;
        this.isMulti = options.isMulti;
        this.isLinkDelete = options.isLinkDelete || false;
        this.isAdvanced = options.isAdvanced ? options.isAdvanced : false;
        this.addButton = options.addButton;
        this.isContainsNestedControl = options.isContainsNestedControl;
        this.events = options.events;
        this.isLoadComponent = options.isLoadComponent;
        this.accept = options.accept || '*';
        this.readonly = !!options.readOnly;
        this.autoOptions = options.autoOptions;
    }
}
