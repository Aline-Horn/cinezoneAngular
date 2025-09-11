import { HttpInterceptorFn, HttpResponse } from "@angular/common/http";
import { tap } from "rxjs";

export const loggingInterceptor: HttpInterceptorFn = (req, next) => { //Intercepteur HTTP : si le backend répond 401, redirigez vers /login.
  // On log la méthode & l'URL appellé durant la requête.
  console.log(`${req.method} ${req.url}`);

  // next(req) c'est ce qui se produit de base (on laisse la requête continuer)
  // l'opérateur pipe permet d'agir sur le retour de la requête
  return next(req).pipe(
    // tap permet d'observer l'evenement, sans interagir avec.
    // On pourrait ici, verifier si le code retour est 401 et rediriger vers login.
    tap((event) => {
      //
      if (event instanceof HttpResponse) {
        console.log(`${req.method} ${req.url}`, event.status);
      }
    })
  );
};