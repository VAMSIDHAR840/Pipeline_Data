import { Pipe, PipeTransform } from "@angular/core";

@Pipe({
    name: "bg_color",
    pure: true,
})
export class BgColor implements PipeTransform {
    transform(value: any, totalValue: any): any {
        const v1: number = parseFloat(value);
        const v2: number = parseFloat(totalValue);
        if (v1 < v2) {
            const valuePer = (v1 / v2) * 100;
            const valueColor =
                valuePer <= 60
                    ? "#28a745"
                    : valuePer > 60 && valuePer <= 80
                        ? "#ffc107"
                        : "#ff3548";
            return `linear-gradient(to right, ${valueColor} ${valuePer}%, #96d887 0%)`;
        } else {
            const valuePer = (v2 / v1) * 100;
            return `linear-gradient(to right, #ff3548 ${valuePer}%, #ce0000 0%)`;
        }
    }
}