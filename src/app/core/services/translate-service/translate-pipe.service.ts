import { Injectable } from "@angular/core";
import { TranslateServiceService } from "./translate-service.service";
import { TranslatePipePipe } from "../../.././shared/pipe/translate-pipe.pipe";
 
@Injectable({
  providedIn: "root",
})
export class TranslatePipeService {

  private BDBtranslate = new TranslatePipePipe(this.translateService);
  constructor(private translateService: TranslateServiceService) {}
  BDBtranslateService(value: string) {
    return this.BDBtranslate.transform(value);
  }
}