options(shiny.maxRequestSize = 64 * 1024)
library(shiny)
required_storage <- c("jsonlite")
missing_storage <- required_storage[!vapply(required_storage, requireNamespace, logical(1), quietly=TRUE)]
if(length(missing_storage)) {
  message("Missing application dependencies: ",paste(missing_storage,collapse=", "))
  shinyApp(ui=tags$div(style="padding:32px;font-family:sans-serif",tags$h2("Servicio no disponible"),tags$p("Intentá nuevamente más tarde.")),server=function(input,output,session){})
} else {
source("R/storage.R", local = TRUE)
store <- open_store()
demo_services <- jsonlite::fromJSON("data/demo-services.json", simplifyVector = FALSE)

ui <- htmltools::tagList(
  tags$head(
    tags$title("Red TB · Servicios y orientación"),
    tags$meta(name="viewport", content="width=device-width, initial-scale=1, viewport-fit=cover"),
    tags$meta(name="description", content="Red de laboratorios, profesionales y referentes de tuberculosis en Argentina."),
    tags$link(rel="stylesheet", href="vendor/leaflet.css"),
    tags$link(rel="stylesheet", href="vendor/MarkerCluster.css"),
    tags$link(rel="stylesheet", href="app.css?v=20261104d"),
    tags$link(rel="stylesheet", href="theme.css?v=20261104d"),
    tags$link(rel="stylesheet", href="identity.css?v=20261127"),
    tags$link(id="dark-appearance", rel="stylesheet", href="identity-dark.css?v=20261127", media="not all"),
    tags$script(src="appearance.js?v=20261127"),
    tags$script(src="vendor/leaflet.js"),
    tags$script(src="vendor/leaflet.markercluster.js")
  ),
  includeHTML("www/body.html"),
  tags$script(src="data.js?v=20261104d"),
  tags$script(src="localities.js?v=20261104d"),
  tags$script(src="directory.js?v=20261104d"),
  tags$script(src="clinical.js?v=20261104d"),
  tags$script(src="app.js?v=20261127c"),
  tags$script(src="clinical-ui.js?v=20261104d")
)

server <- function(input, output, session) {
  last_submission <- -Inf
  services <- reactivePoll(15000, session,
    checkFunc = function() services_stamp(store),
    valueFunc = function() published_services(store))
  observe({
    session$sendCustomMessage("tb-services", list(services=services(), storage=TRUE))
  })
  observeEvent(input$tb_contribution, {
    request <- input$tb_contribution
    request_id <- if(is.list(request) && is.character(request$request_id)) substr(request$request_id,1,80) else ""
    tryCatch({
      if(as.numeric(Sys.time()) - last_submission < 45) stop("Esperá unos segundos antes de enviar otro aporte.", call.=FALSE)
      result <- save_contribution(store, request)
      last_submission <<- as.numeric(Sys.time())
      session$sendCustomMessage("tb-contribution-result", list(ok=TRUE, id=result, request_id=request_id))
    }, error=function(error) {
      session$sendCustomMessage("tb-contribution-result", list(ok=FALSE, message=conditionMessage(error), request_id=request_id))
    })
  }, ignoreInit=TRUE)
}
shinyApp(ui, server)
}
