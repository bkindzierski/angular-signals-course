import { HttpContextToken } from "@angular/common/http";

/** for skipping the lkoad indicator */
export const SkipLoading =  new HttpContextToken(
    ()=>false
)