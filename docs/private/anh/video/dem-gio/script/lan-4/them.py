"""them.py <ten> : doc json tu stdin, ghi vao sua4.json"""
import sys,json
d=json.load(open('sua4.json')); d.setdefault(sys.argv[1],{}).update(json.load(sys.stdin)); json.dump(d,open('sua4.json','w')); print({k:len(v) for k,v in d.items()})
