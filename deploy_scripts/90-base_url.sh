if [ -n "${BASE_URL}" ] ; then
  sed -i "s,{BASE_URL},${BASE_URL}," /www/index.html
fi
