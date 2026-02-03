import { DatePipe } from "@angular/common";
import { Pipe, PipeTransform } from "@angular/core";

@Pipe({
  name: "nextTriggerTime",
  pure: true,
})
export class NextTriggerTimePipe implements PipeTransform {
  constructor(private datePipe: DatePipe) {}

  getNextTriggerTime(cronExpression: string) {
    const fields = cronExpression.split(" ");
    if (fields.length !== 7) return "INVALID CRON";
    const second = this.parseField(fields[0], 0, 59);
    const minute = this.parseField(fields[1], 0, 59);
    const hour = this.parseField(fields[2], 0, 23);
    const dayOfMonth = this.parseField(fields[3], 1, 31);
    const month = this.parseField(fields[4], 1, 12);
    const dayOfWeek = this.parseDayOfWeekField(fields[5]);
    const year = this.parseField(fields[6], new Date().getFullYear(), 2099); // Adjust range if needed

    let date = new Date();
    date.setSeconds(date.getSeconds() + 1);
    while (true) {
        if (
            second.includes(date.getSeconds()) &&
            minute.includes(date.getMinutes()) &&
            hour.includes(date.getHours()) &&
            dayOfMonth.includes(date.getDate()) &&
            month.includes(date.getMonth() + 1) &&
            dayOfWeek.includes(date.getDay()) &&
            year.includes(date.getFullYear())
        ) {
            return date;
        }

        // Increment by 1 second instead of 1 minute
        date.setSeconds(date.getSeconds() + 1);
    }
}

  parseField(field, min, max) {
    if (field === "*") {
      return Array.from({ length: max - min + 1 }, (_, i) => i + min);
    }

    if (field.includes("/")) {
      const [start, increment] = field.split("/");
      const range = Array.from({ length: max - min + 1 }, (_, i) => i + min);
      const parsedStart = start === "*" ? min : parseInt(start, 10);
      const parsedIncrement = parseInt(increment, 10);

      return range.filter(
        (value) => (value - parsedStart) % parsedIncrement === 0
      );
    }

    return field.split(",").map((value) => parseInt(value, 10));
  }

  parseDayOfWeekField(field) {
    const dayNames = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

    if (field === "*") {
      return Array.from({ length: 7 }, (_, i) => i);
    }

    if (field.includes("/")) {
      const [start, increment] = field.split("/");
      const range = Array.from({ length: 7 }, (_, i) => i);
      const parsedStart =
        start === "*"
          ? 0
          : dayNames.findIndex(
              (name) => name.toLowerCase() === start.toLowerCase()
            );
      const parsedIncrement = parseInt(increment, 10);

      return range
        .filter((value) => (value - parsedStart + 7) % 7 === 0)
        .map((value) => (value + parsedStart) % 7);
    }

    return field
      .split(",")
      .map((value) =>
        dayNames.findIndex((name) => name.toLowerCase() === value.toLowerCase())
      );
  }

  transform(cron: string): string {
    if (cron === "" || !cron) return "";
    cron = cron.replace('?', '*');
    if(cron.split(' ').length !== 7) return "INVALID CRON";
    const nextTriggerDate = this.getNextTriggerTime(cron);
    const nextTriggerDateString = this.datePipe.transform(
      nextTriggerDate,
      "medium"
    );
    return nextTriggerDateString;
  }
}
